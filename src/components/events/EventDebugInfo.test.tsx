import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import EventDebugInfo, { toRows } from "./EventDebugInfo";

jest.mock("../base/Console", () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => <pre>{children}</pre>,
}));

describe("toRows", () => {
  it("reads a list of form fields, sorted by name", () => {
    expect(
      toRows([
        { name: "units", value: "2" },
        { name: "process", value: "web" },
      ])
    ).toEqual([
      ["process", "web"],
      ["units", "2"],
    ]);
  });

  it("unwraps a list holding one object", () => {
    expect(toRows([{ unit: "web-1", force: true }])).toEqual([
      ["force", true],
      ["unit", "web-1"],
    ]);
  });

  it("reads an object and a bare value", () => {
    expect(toRows({ image: "v1" })).toEqual([["image", "v1"]]);
    expect(toRows("hello")).toEqual([["value", "hello"]]);
  });
});

describe("EventDebugInfo", () => {
  it("hides empty fields and opens nested objects on demand", () => {
    render(
      <EventDebugInfo
        title="Start data"
        data={{ image: "v1", commit: "", build: true, app: { name: "blog" } }}
      />
    );

    expect(screen.getByRole("rowheader", { name: "image" })).toBeVisible();
    expect(screen.getByText("true")).toBeVisible();
    expect(screen.queryByRole("rowheader", { name: "commit" })).toBeNull();
    expect(screen.queryByText("blog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Show 1 empty" }));
    expect(screen.getByRole("rowheader", { name: "commit" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "1 field" }));
    expect(screen.getByText("blog")).toBeVisible();
  });

  it("still offers the raw JSON", () => {
    render(<EventDebugInfo title="Start data" data={{ image: "v1" }} />);

    fireEvent.click(screen.getByRole("button", { name: "View JSON" }));
    expect(screen.getByText(/"image": "v1"/)).toBeVisible();
  });
});
