import Streamer, { parseJSONLines } from "./app";

test("creates an empty streamer", () => {
  const streamer = new Streamer();

  expect(streamer.buffer).toEqual([]);
  expect(streamer.listenersCount).toBe(0);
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
    const info = jest.spyOn(console, "info").mockImplementation(() => {});
    const { batches } = parseJSONLines(
      `\n\n{not json\n${JSON.stringify([log("x")])}\n`
    );
    expect(batches).toEqual([[log("x")]]);
    expect(info).toHaveBeenCalledTimes(1);
    info.mockRestore();
  });
});
