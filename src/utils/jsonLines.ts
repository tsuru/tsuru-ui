// tsuru streams one JSON value per line, plus blank keep-alive lines.
// Returns the parsed values and the unfinished last line.
export const parseJSONLines = <T>(
  text: string
): { batches: T[]; rest: string } => {
  const lines = text.split("\n");
  const rest = lines.pop() ?? "";
  const batches: T[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      batches.push(JSON.parse(line));
    } catch (err) {
      console.info("Error parsing log line", err);
    }
  }
  return { batches, rest };
};
