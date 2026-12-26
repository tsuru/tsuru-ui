import { render, screen, fireEvent } from "@testing-library/react";

import AppConfigurationStep from "./AppConfigurationStep";
import config from "../../../config";
import { Pool } from "../../../types/provisioner";
import * as provisionerHooks from "../../../hooks/provisioner";
import * as authHooks from "../../../hooks/auth";

vi.mock("../../../hooks/provisioner");
vi.mock("../../../hooks/auth");

// Pool groups are deployment-specific, so each test sets the fixture it needs
// on top of the bundled defaults, which ship none.
vi.mock("../../../config", async () => ({
  __esModule: true,
  default: {
    ...(
      await vi.importActual<typeof import("../../../configDefaults")>(
        "../../../configDefaults"
      )
    ).default,
  },
}));

const mockUsePools = vi.mocked(provisionerHooks.usePools);
const mockUsePlatforms = vi.mocked(provisionerHooks.usePlatforms);
const mockUseTeams = vi.mocked(authHooks.useTeams);

const pool = (name: string, teams: Array<string>): Pool => ({
  Name: name,
  Provisioner: "kubernetes",
  Default: false,
  allowed: {
    plan: [],
    router: [],
    service: [],
    team: teams,
    "volume-plan": [],
  },
});

const pools = [pool("dev-a-dev", ["myteam"]), pool("dev-b-prod", ["other"])];

// The pool and platform selects share the same role, so the pool one is found
// through its own label.
const poolSelect = () => screen.getByLabelText("Select pool");

const asyncValue = <T,>(value: T) =>
  ({ loading: false, value, error: undefined } as any);

describe("AppConfigurationStep", () => {
  beforeEach(() => {
    mockUsePools.mockReturnValue(asyncValue(pools));
    mockUsePlatforms.mockReturnValue(asyncValue([]));
    mockUseTeams.mockReturnValue(asyncValue([{ name: "myteam" } as any]));
  });

  afterEach(() => {
    delete config.appPoolGroups;
    vi.clearAllMocks();
  });

  it("offers the pools of the team directly when no pool groups are configured", () => {
    render(
      <AppConfigurationStep formData={{ team: "myteam" }} onChange={vi.fn()} />
    );

    expect(
      screen.queryByText("Deployment Environment")
    ).not.toBeInTheDocument();
    expect(screen.getByText("Pool")).toBeVisible();

    fireEvent.mouseDown(poolSelect());

    expect(
      screen.getAllByRole("option").map((option) => option.textContent)
    ).toEqual(["dev-a-dev"]);
  });

  it("requires a pool group first when pool groups are configured", () => {
    config.appPoolGroups = [
      { name: "Development", description: "dev pools", regex: /-dev$/ },
    ];

    const { rerender } = render(
      <AppConfigurationStep formData={{ team: "myteam" }} onChange={vi.fn()} />
    );

    expect(screen.getByText("Deployment Environment")).toBeInTheDocument();
    expect(screen.getByText("Pool")).not.toBeVisible();

    rerender(
      <AppConfigurationStep
        formData={{ team: "myteam", poolGroup: "Development" }}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByText("Pool")).toBeVisible();

    fireEvent.mouseDown(poolSelect());

    expect(
      screen.getAllByRole("option").map((option) => option.textContent)
    ).toEqual(["dev-a-dev"]);
  });
});
