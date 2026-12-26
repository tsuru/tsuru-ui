import { render, screen, fireEvent } from "@testing-library/react";
import RollbackDialog from "./RollbackDialog";
import DisableRollbackDialog from "./DisableRollbackDialog";

const idle = { loading: false, error: null, success: false };

describe("RollbackDialog", () => {
  const renderDialog = (state: object, handlers = {}) =>
    render(
      <RollbackDialog
        open
        appName="my-app"
        version={3}
        image="registry/my-app:v3"
        streamState={{ ...idle, stream: "", ...state }}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
        {...handlers}
      />
    );

  test("asks for confirmation and calls the handlers", () => {
    const onConfirm = vi.fn();
    const onClose = vi.fn();
    renderDialog({}, { onConfirm, onClose });

    expect(
      screen.getByRole("heading", { name: "Confirm Rollback" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("You are about to rollback my-app")
    ).toBeInTheDocument();
    expect(screen.getByText("V3")).toBeInTheDocument();
    expect(screen.getByText("registry/my-app:v3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Confirm Rollback" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("shows the output and blocks the close button while it runs", () => {
    renderDialog({ loading: true, stream: "---- Building ----\n ---> step" });

    expect(screen.getByText("Deploying Rollback...")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByText("Building")).toBeInTheDocument();
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Please wait..." })
    ).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  });

  test("shows success and a Done button", () => {
    const onClose = vi.fn();
    renderDialog({ success: true }, { onClose });

    expect(screen.getByText("Rollback Successful!")).toBeInTheDocument();
    expect(
      screen.getByText("my-app is now running version 3")
    ).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("shows the error and a Close button", () => {
    renderDialog({ error: new Error("image not found") });

    expect(screen.getByText("Rollback Failed")).toBeInTheDocument();
    expect(screen.getByText("image not found")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeEnabled();
  });
});

describe("DisableRollbackDialog", () => {
  const renderDialog = (state: object, handlers = {}) =>
    render(
      <DisableRollbackDialog
        open
        appName="my-app"
        version={3}
        image="registry/my-app:v3"
        state={{ ...idle, ...state }}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
        {...handlers}
      />
    );

  test("needs a reason and sends it without the outer spaces", () => {
    const onConfirm = vi.fn();
    renderDialog({}, { onConfirm });

    const confirm = screen.getByRole("button", { name: "Disable Rollback" });
    expect(confirm).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Reason for disabling/), {
      target: { value: "  bad build  " },
    });
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledWith("bad build");
  });

  test("shows a spinner while it runs, with no progress bar in the header", () => {
    renderDialog({ loading: true });

    expect(screen.getByText("Disabling Rollback...")).toBeInTheDocument();
    expect(
      screen.getByText("Disabling rollback for version 3...")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Please wait..." })
    ).toBeDisabled();
  });

  test("shows success and the error", () => {
    const { unmount } = renderDialog({ success: true });
    expect(screen.getByText("Rollback Disabled")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
    unmount();

    renderDialog({ error: new Error("not allowed") });
    expect(screen.getByText("Failed to Disable")).toBeInTheDocument();
    expect(screen.getByText("not allowed")).toBeInTheDocument();
  });
});
