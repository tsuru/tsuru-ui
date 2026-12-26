// The direct path keeps the full build out without relying on tree shaking.
import PrismLight from "react-syntax-highlighter/dist/esm/prism-light";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import hcl from "react-syntax-highlighter/dist/esm/languages/prism/hcl";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import lua from "react-syntax-highlighter/dist/esm/languages/prism/lua";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import nginx from "react-syntax-highlighter/dist/esm/languages/prism/nginx";

// The full Prism build registers every language and is the largest part of
// the bundle. Register a language here before a view uses it: a language that
// is not in this list renders as plain text.
PrismLight.registerLanguage("bash", bash);
PrismLight.registerLanguage("hcl", hcl);
PrismLight.registerLanguage("json", json);
PrismLight.registerLanguage("lua", lua);
PrismLight.registerLanguage("markdown", markdown);
PrismLight.registerLanguage("nginx", nginx);

export default PrismLight;
