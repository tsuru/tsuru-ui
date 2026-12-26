import Streamer, { LogLine } from "./streamer";

export type RPaasLogTarget = { service: string; instance: string };

// A line is "<date> [<pod>][<container>] <message>".
const parseLine = (line: string): LogLine | null => {
  const parts = line.split(" ");
  if (parts.length < 2) {
    return null;
  }

  const date = parts.shift() as string;
  const podAndContainer = parts.shift() as string;

  const podParts = podAndContainer.split("]");
  if (podParts.length < 2) {
    return null;
  }

  return {
    date,
    message: parts.join(" "),
    primary: podParts[0].replace("[", ""),
    secondary: podParts[1].replace("[", ""),
  };
};

const rpaasStreamer = new Streamer<RPaasLogTarget>({
  url: ({ service, instance }, qs, filter) =>
    `/1.20/services/${service}/resources/${instance}/log?${new URLSearchParams({
      ...qs,
      ...filter,
    })}`,
  parse: (text) => {
    const raw = text.split("\n");
    const rest = raw.pop() ?? "";
    const lines = raw
      .map(parseLine)
      .filter((line): line is LogLine => line !== null);
    return { lines, rest };
  },
});

export { parseLine };
export default rpaasStreamer;
