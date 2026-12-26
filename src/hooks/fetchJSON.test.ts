import { renderHook, waitFor } from "@testing-library/react";
import { fetchJSON, fetchList, useJSON, useList } from "./fetchJSON";
import { readMessages } from "./stream";
import { useFetch } from "../contexts/auth";

vi.mock("../contexts/auth", () => ({
  useFetch: vi.fn(),
}));

const fetchOf = (response: Response) => vi.fn().mockResolvedValue(response);

describe("fetchJSON and fetchList", () => {
  test("parses the body of a 200", async () => {
    const fetch = fetchOf(new Response('{"name":"a"}'));
    expect(await fetchJSON(fetch, "/apps/a", "app")).toEqual({ name: "a" });
    expect(fetch).toHaveBeenCalledWith("/apps/a");
  });

  test("a 204 is an empty list", async () => {
    const fetch = fetchOf(new Response(null, { status: 204 }));
    expect(await fetchList(fetch, "/apps", "apps")).toEqual([]);
  });

  test("names the resource and the status in the error", async () => {
    const fetch = fetchOf(
      new Response("", { status: 302, statusText: "Found" })
    );
    await expect(fetchJSON(fetch, "/apps/a", "app")).rejects.toThrow(
      "could not fetch app, Found (302)"
    );
    await expect(fetchList(fetch, "/apps", "apps")).rejects.toThrow(
      "could not fetch apps, Found (302)"
    );
  });
});

describe("readMessages", () => {
  const streamOf = (chunks: string[]) => {
    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        start(controller) {
          chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
          controller.close();
        },
      })
    );
  };

  test("joins a line split across chunks and reads a last line with no newline", async () => {
    const messages: string[] = [];
    await readMessages(
      streamOf(['{"Message":"on', 'e"}\n\n{"Message":"two"}']),
      (message) => messages.push(message)
    );
    expect(messages).toEqual(["one", "two"]);
  });

  test("skips bad lines and lines with no message", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const messages: string[] = [];
    await readMessages(
      streamOf(['not json\n{"Other":1}\nnull\n{"Message":"ok"}\n']),
      (message) => messages.push(message)
    );
    expect(messages).toEqual(["ok"]);
    info.mockRestore();
  });
});

describe("useJSON and useList", () => {
  test("loads again when the path or the reload key changes", async () => {
    const fetch = vi.fn(
      async (path: string) => new Response(JSON.stringify({ path }))
    );
    vi.mocked(useFetch).mockReturnValue(fetch);

    const { result, rerender } = renderHook(
      ({ id, key }) => useJSON<{ path: string }>(`/jobs/${id}`, "job", key),
      { initialProps: { id: "a", key: 0 } }
    );
    await waitFor(() =>
      expect(result.current.value).toEqual({ path: "/jobs/a" })
    );

    rerender({ id: "a", key: 0 });
    expect(fetch).toHaveBeenCalledTimes(1);

    rerender({ id: "b", key: 0 });
    await waitFor(() =>
      expect(result.current.value).toEqual({ path: "/jobs/b" })
    );

    rerender({ id: "b", key: 1 });
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
  });

  test("useList gives an empty list for a 204 and the error for a failure", async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 204 }));
    vi.mocked(useFetch).mockReturnValue(fetch);
    const { result: empty } = renderHook(() => useList("/apps", "apps"));
    await waitFor(() => expect(empty.current.value).toEqual([]));

    fetch.mockRejectedValue(new Error("forbidden"));
    const { result: failed } = renderHook(() => useList("/pools", "pools"));
    await waitFor(() =>
      expect(failed.current.error?.message).toBe("forbidden")
    );
  });
});
