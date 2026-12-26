import streamer, { parseJSONLines } from "./app";
import rpaasStreamer from "./rpaas";

test("creates an empty streamer", () => {
  expect(streamer.buffer).toEqual([]);
  expect(streamer.listenersCount).toBe(0);
});

const response = (body: string) => new Response(body);

test("fills the buffer with app lines in the shared shape", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue(
      response(
        JSON.stringify([
          { Date: "d1", Message: "hello", Source: "app", Unit: "web-1" },
        ]) + "\n"
      )
    );
  await streamer.fillBuffer({
    fetch,
    target: { app: "myapp" },
    filter: { unit: "web-1" },
  });
  expect(fetch).toHaveBeenCalledWith("/apps/myapp/log?lines=100&unit=web-1");
  expect(streamer.buffer).toMatchObject([
    { date: "d1", message: "hello", primary: "app", secondary: "web-1" },
  ]);
});

test("fills the buffer with rpaas lines and skips bad ones", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue(
      response("2024-01-01 [pod-1][nginx] GET / 200\nbroken\n\n")
    );
  await rpaasStreamer.fillBuffer({
    fetch,
    target: { service: "rpaasv2", instance: "inst" },
    filter: {},
  });
  expect(fetch).toHaveBeenCalledWith(
    "/1.20/services/rpaasv2/resources/inst/log?lines=100"
  );
  expect(rpaasStreamer.buffer).toMatchObject([
    {
      date: "2024-01-01",
      message: "GET / 200",
      primary: "pod-1",
      secondary: "nginx",
    },
  ]);
});

const chunked = (chunks: string[]) => {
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

test("streams rpaas lines and joins a line split across chunks", async () => {
  const fetch = vi
    .fn()
    .mockResolvedValue(
      chunked([
        "2024-01-01 [pod-1][ngi",
        "nx] GET /a\n2024-01-02 [pod-2][nginx] GET /b\n",
      ])
    );
  const target = { service: "rpaasv2", instance: "streamed" };
  rpaasStreamer.start({ fetch, target, filter: { pod: "pod-1" } });
  await vi.waitFor(() => expect(rpaasStreamer.buffer).toHaveLength(2));

  expect(fetch).toHaveBeenCalledWith(
    "/1.20/services/rpaasv2/resources/streamed/log?lines=10&follow=1&pod=pod-1",
    expect.objectContaining({ signal: expect.any(AbortSignal) })
  );
  expect(rpaasStreamer.buffer).toMatchObject([
    { primary: "pod-1", secondary: "nginx", message: "GET /a" },
    { primary: "pod-2", secondary: "nginx", message: "GET /b" },
  ]);
  expect(rpaasStreamer.buffer[0].id! < rpaasStreamer.buffer[1].id!).toBe(true);

  rpaasStreamer.forceStop();
  expect(rpaasStreamer.abortController).toBeNull();
});

describe("parseJSONLines", () => {
  const log = (Message: string) => ({ Message });

  test("parses one batch per line and keeps the unfinished tail", () => {
    const { batches, rest } = parseJSONLines(
      `${JSON.stringify([log("a"), log("b")])}\n[{"Message":"c`
    );
    expect(batches).toEqual([[log("a"), log("b")]]);
    expect(rest).toBe('[{"Message":"c');
  });

  test("completes a line split across chunks", () => {
    const first = parseJSONLines('[{"Message":"he');
    expect(first.batches).toEqual([]);
    const second = parseJSONLines(first.rest + 'llo"}]\n');
    expect(second.batches).toEqual([[log("hello")]]);
    expect(second.rest).toBe("");
  });

  test("skips blank keep-alive lines and bad lines", () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const { batches } = parseJSONLines(
      `\n\n{not json\n${JSON.stringify([log("x")])}\n`
    );
    expect(batches).toEqual([[log("x")]]);
    expect(info).toHaveBeenCalledTimes(1);
    info.mockRestore();
  });
});
