import { AppLogLine } from "../types/app";
import Streamer from "./streamer";
import { parseJSONLines } from "../utils/jsonLines";

export { parseJSONLines };

// A Hacking way to provide similar process.nextTick on the browser
const ensureCallable = (fn: any) => {
  if (typeof fn !== "function") throw new TypeError(fn + " is not a function");
  return fn;
};
const processFake: any = {
  // need to be a function to preserve "this" property
  nextTick: function (cb: any, ...args: Array<any>) {
    setTimeout(() => {
      ensureCallable(cb)(...args);
    }, 0);
  },
};

// Only where none exists: the tests run with the real one.
if (!window.process) {
  window.process = processFake;
}

export type AppLogTarget = { app?: string; job?: string };

// tsuru writes each log batch as one JSON array per line.
const appStreamer = new Streamer<AppLogTarget>({
  url: ({ app, job }, qs, filter) => {
    if (app) {
      return `/apps/${app}/log?${new URLSearchParams({ ...qs, ...filter })}`;
    }
    if (job) {
      return `/jobs/${job}/log?${new URLSearchParams(qs)}`;
    }
    throw new Error("no job neither app provided");
  },
  parse: (text) => {
    const { batches, rest } = parseJSONLines<AppLogLine[] | null>(text);
    const lines = batches.flatMap((batch) => batch ?? []);
    return {
      lines: lines.map((line) => ({
        date: line.Date,
        message: line.Message,
        primary: line.Source,
        secondary: line.Unit,
      })),
      rest,
    };
  },
});

export default appStreamer;
