import { parseJSONLines } from "../utils/jsonLines";

// Reads the output of a tsuru action: one JSON object per line, with the
// text in the Message field.
const readMessages = async (
  response: Response,
  onMessage: (message: string) => void
) => {
  if (!response.body) return;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let pending = "";

  while (true) {
    const { done, value } = await reader.read();
    // The last line can come without a newline, so close it at the end.
    pending += done ? "\n" : decoder.decode(value, { stream: true });
    const { batches, rest } = parseJSONLines<{ Message?: string }>(pending);
    pending = rest;
    for (const item of batches) {
      if (item?.Message) onMessage(item.Message);
    }
    if (done) break;
  }
};

export { readMessages };
