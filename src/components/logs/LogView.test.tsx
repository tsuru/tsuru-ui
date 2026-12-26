import { render, screen, fireEvent } from "@testing-library/react";
import TsuruLog from "./TsuruLog";
import RPaasLog from "../rpaas/RPaasLog";
import { useFetch } from "../../contexts/auth";
import { setConfigForTests } from "../../configRuntime";
import defaults from "../../configDefaults";
import { App } from "../../types/app";
import { Job } from "../../types/jobs";

vi.mock("../../contexts/auth", () => ({
  useFetch: vi.fn(),
}));

const mockFetch = vi.fn();

// LogView renders again once per second, so a line can take that long.
const findLine = (text: string) =>
  screen.findByText(text, { exact: false }, { timeout: 3000 });

const appLines = [
  {
    Date: "2026-01-01T10:00:00Z",
    Message: "from one",
    Source: "app",
    Unit: "web-1",
  },
  {
    Date: "2026-01-01T10:00:01Z",
    Message: "from two",
    Source: "app",
    Unit: "web-2",
  },
];

beforeEach(() => {
  vi.mocked(useFetch).mockReturnValue(mockFetch);
  mockFetch.mockReset();
  // jsdom has no scrollIntoView, and LogView calls it while it follows.
  Element.prototype.scrollIntoView = vi.fn();
  window.history.replaceState(null, "", "/");
});

describe("TsuruLog", () => {
  test("loads the history of an app and filters by unit", async () => {
    mockFetch.mockImplementation(
      async () => new Response(JSON.stringify(appLines) + "\n")
    );
    render(<TsuruLog app={{ name: "app-one" } as App} />);

    expect(await findLine("from one")).toBeInTheDocument();
    expect(screen.getByText("from two", { exact: false })).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith("/apps/app-one/log?lines=100");

    fireEvent.click(screen.getByText("web-1"));

    expect(screen.getByText("unit: web-1 ⅹ")).toBeInTheDocument();
    expect(screen.queryByText("from two", { exact: false })).toBeNull();
    // The unit filter hides the source chips of the app log.
    expect(screen.queryByText("app")).toBeNull();
    expect(window.location.search).toBe("?unit=web-1");
    expect(mockFetch).toHaveBeenLastCalledWith(
      "/apps/app-one/log?lines=100&unit=web-1"
    );

    fireEvent.click(screen.getByText("unit: web-1 ⅹ"));
    expect(await findLine("from two")).toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  test("reads the first filter from the URL", async () => {
    window.history.replaceState(null, "", "/?source=tsuru");
    mockFetch.mockImplementation(async () => new Response("[]\n"));
    render(<TsuruLog app={{ name: "app-two" } as App} />);

    expect(screen.getByText("source: tsuru ⅹ")).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(
      "/apps/app-two/log?lines=100&source=tsuru"
    );
  });

  test("loads the log of a job and links to the cloud provider", async () => {
    setConfigForTests({
      ...defaults,
      cloudProviderLogsForJob: (job: Job) => `https://logs.example/${job.name}`,
    });
    mockFetch.mockImplementation(
      async () => new Response(JSON.stringify(appLines) + "\n")
    );
    render(<TsuruLog job={{ name: "job-one" } as Job} />);

    expect(await findLine("from one")).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith("/jobs/job-one/log?lines=100");
    expect(
      screen.getByRole("link", { name: "View logs on Cloud Provider" })
    ).toHaveAttribute("href", "https://logs.example/job-one");
    setConfigForTests(defaults);
  });

  test("follows the log when the user asks", async () => {
    mockFetch.mockImplementation(async (url: string) =>
      url.includes("follow=1")
        ? new Response(
            JSON.stringify([{ ...appLines[0], Message: "live line" }]) + "\n"
          )
        : new Response("[]\n")
    );
    render(<TsuruLog app={{ name: "app-three" } as App} />);

    fireEvent.click(screen.getByRole("button", { name: "Follow logs" }));

    expect(await findLine("live line")).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(
      "/apps/app-three/log?lines=10&follow=1",
      expect.anything()
    );
    expect(
      screen.getByRole("button", { name: "Stop following logs to scroll" })
    ).toBeInTheDocument();
  });
});

describe("RPaasLog", () => {
  test("loads the history and filters by pod", async () => {
    mockFetch.mockImplementation(
      async () =>
        new Response(
          "2026-01-01T10:00:00Z [pod-1][nginx] GET /one\n" +
            "2026-01-01T10:00:01Z [pod-2][nginx] GET /two\n"
        )
    );
    render(<RPaasLog pool="p" service="rpaasv2" instance="inst" />);

    expect(await findLine("GET /one")).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith(
      "/1.20/services/rpaasv2/resources/inst/log?lines=100"
    );

    fireEvent.click(screen.getByText("pod-2"));

    expect(screen.getByText("pod: pod-2 ⅹ")).toBeInTheDocument();
    expect(screen.queryByText("GET /one", { exact: false })).toBeNull();
    // The pod filter keeps the container chips.
    expect(screen.getByText("nginx")).toBeInTheDocument();
    expect(window.location.search).toBe("?pod=pod-2");
  });
});
