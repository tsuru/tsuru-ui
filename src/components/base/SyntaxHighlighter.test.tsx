import { renderToStaticMarkup } from "react-dom/server";
import SyntaxHighlighter from "./SyntaxHighlighter";

describe("SyntaxHighlighter", () => {
  it.each(["bash", "hcl", "json", "lua", "markdown", "nginx"])(
    "highlights %s",
    (language) => {
      const view = renderToStaticMarkup(
        <SyntaxHighlighter language={language}>
          {'# title\nlocal x = "a"\n{"a": 1}\nserver { listen 80; }'}
        </SyntaxHighlighter>
      );

      expect(view).toContain('class="token');
    }
  );

  it("renders a language that is not registered as plain text", () => {
    const view = renderToStaticMarkup(
      <SyntaxHighlighter language="python">{"x = 1"}</SyntaxHighlighter>
    );

    expect(view).not.toContain('class="token');
    expect(view).toContain("x = 1");
  });
});
