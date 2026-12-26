import { Fetcher } from "../contexts/auth";

const streamerBufferSize = 200;

let uniqueID = 0;

// A log line in the one shape that LogView renders. primary and secondary
// are the two values a user can filter by.
export type LogLine = {
  id?: number; // just for internal use
  date: string;
  message: string;
  primary: string;
  secondary: string;
};

export type LogFilter = Record<string, string>;

export type LogSource<T> = {
  // qs holds the line count and the follow flag.
  url: (target: T, qs: Record<string, string>, filter: LogFilter) => string;
  // Returns the complete lines and the unfinished last line.
  parse: (text: string) => { lines: LogLine[]; rest: string };
};

type Query<T> = { target: T; filter: LogFilter };

class Streamer<T> {
  source: LogSource<T>;
  abortController: AbortController | null = null;
  lastFilter = "";
  bufferPopulatedBy = "";
  buffer: Array<LogLine> = [];
  listenersCount = 0;
  lastError: Error | null = null;

  constructor(source: LogSource<T>) {
    this.source = source;
  }

  start({ fetch, target, filter }: Query<T> & { fetch: Fetcher }) {
    this.listenersCount++;
    const filterString = JSON.stringify({ filter, target });
    if (filterString === this.lastFilter && this.abortController !== null) {
      return;
    }

    this.lastFilter = filterString;

    if (this.abortController) {
      this.abortController.abort();
      this.buffer = [];
    }

    this.lastError = null;
    this.streamLines({ fetch, target, filter }).catch((e) => {
      this.lastError = e;
    });
  }

  async streamLines({ fetch, target, filter }: Query<T> & { fetch: Fetcher }) {
    this.abortController = new AbortController();

    const response = await fetch(
      this.source.url(target, { lines: "10", follow: "1" }, filter),
      { signal: this.abortController.signal }
    );
    if (!response.body) return;
    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader();
    this.buffer = [];
    let pending = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }

      const { lines, rest } = this.source.parse(pending + value);
      pending = rest;
      for (const line of lines) {
        this.push(line);
      }
    }
  }

  push(line: LogLine) {
    uniqueID++;
    line.id = uniqueID;
    if (this.buffer.length > streamerBufferSize) {
      this.buffer.shift();
    }
    this.buffer.push(line);
  }

  bufferPreviousPopulated({ target, filter }: Query<T>) {
    if (this.buffer.length === 0) {
      return false;
    }

    return this.bufferPopulatedBy === JSON.stringify({ filter, target });
  }

  async fillBuffer({ fetch, target, filter }: Query<T> & { fetch: Fetcher }) {
    this.bufferPopulatedBy = JSON.stringify({ filter, target });

    const response = await fetch(
      this.source.url(target, { lines: "100" }, filter)
    );
    const text = await response.text();

    this.buffer = [];
    // The newline closes the last line, so parse returns all of them.
    for (const line of this.source.parse(text + "\n").lines) {
      this.push(line);
    }
  }

  stop() {
    this.listenersCount--;
    if (this.abortController && this.listenersCount === 0) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  forceStop() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}

export default Streamer;
