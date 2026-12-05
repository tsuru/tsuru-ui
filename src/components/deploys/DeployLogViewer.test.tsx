import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import DeployLogViewer from "./DeployLogViewer";

// Console pulls in an ESM-only highlighter that jest can't parse.
jest.mock("../base/Console", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <pre>{children}</pre>
  ),
}));

describe("DeployLogViewer", () => {
  test("renders action lines with an arrow instead of --->", () => {
    const { container } = render(
      <DeployLogViewer log={"---- Updating units ----\n ---> 1 of 1 ready"} />
    );
    expect(screen.getByText("Updating units")).toBeInTheDocument();
    expect(container).toHaveTextContent("→ 1 of 1 ready");
    expect(container).not.toHaveTextContent("--->");
  });

  test("expands and marks error sections", () => {
    render(
      <DeployLogViewer
        log={"---- Build ----\nok\n**** Deploy failed ****\nboom"}
      />
    );
    expect(screen.getByText("Deploy failed")).toBeInTheDocument();
    expect(screen.getByTestId("ErrorOutlineIcon")).toBeInTheDocument();
    expect(screen.getByText("boom")).toBeVisible();
  });
});
