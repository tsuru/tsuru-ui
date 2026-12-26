import { fetchJSON, fetchList } from "./fetchJSON";
import { readMessages } from "./stream";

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
