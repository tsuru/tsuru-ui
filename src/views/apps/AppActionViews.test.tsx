import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppRestartView from "./AppRestartView";
import AppStartView from "./AppStartView";
import AppStopView from "./AppStopView";
import * as appHooks from "../../hooks/app";

vi.mock("../../hooks/app");
vi.mock("react-router-dom", async () => ({
  ...(await vi.importActual<object>("react-router-dom")),
  useParams: () => ({ name: "test-app" }),
  useNavigate: () => vi.fn(),
}));

const mockStreamAction = vi.mocked(appHooks.useAppStreamAction);

type ActionState = ReturnType<typeof appHooks.useAppStreamAction>["action"];

const mockAction = (action: Partial<ActionState>, stream = "") =>
  mockStreamAction.mockReturnValue({
    action: { loading: false, ...action } as ActionState,
    stream,
  });

const pages = [
  {
    View: AppRestartView,
    verb: "restart",
    ing: "Restarting",
    past: "restarted",
  },
  { View: AppStartView, verb: "start", ing: "Starting", past: "started" },
  { View: AppStopView, verb: "stop", ing: "Stopping", past: "stopped" },
];

describe.each(pages)("$verb page", ({ View, verb, ing, past }) => {
  const renderAndConfirm = () => {
    render(
      <MemoryRouter>
        <View />
      </MemoryRouter>
    );
    fireEvent.click(
      screen.getByRole("button", { name: new RegExp(`^${verb}$`, "i") })
    );
  };

  beforeEach(() => mockStreamAction.mockReset());

  test("asks before running the action", () => {
    mockAction({});
    render(
      <MemoryRouter>
        <View />
      </MemoryRouter>
    );
    expect(
      screen.getByText(`Do you want to ${verb} the app test-app?`)
    ).toBeInTheDocument();
    expect(mockStreamAction).toHaveBeenLastCalledWith(
      `/apps/test-app/${verb}`,
      expect.anything(),
      true
    );
  });

  test("shows progress while running", () => {
    mockAction({ loading: true }, "---- Working ----\n ---> step one");
    renderAndConfirm();
    expect(mockStreamAction).toHaveBeenLastCalledWith(
      `/apps/test-app/${verb}`,
      expect.anything(),
      false
    );
    expect(screen.getByText(`${ing} app test-app`)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByText("Working")).toBeInTheDocument();
    expect(screen.queryByText("Back to App")).not.toBeInTheDocument();
  });

  test("shows success and back button", () => {
    mockAction({ value: true });
    renderAndConfirm();
    expect(
      screen.getByText(`App test-app ${past} successfully!`)
    ).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByText("Back to App")).toBeInTheDocument();
  });

  test("shows error and back button", () => {
    mockAction({ error: new Error("boom") });
    renderAndConfirm();
    expect(
      screen.getByText(new RegExp(`Error ${ing.toLowerCase()} app test-app`))
    ).toBeInTheDocument();
    expect(screen.getByText("Back to App")).toBeInTheDocument();
  });
});
