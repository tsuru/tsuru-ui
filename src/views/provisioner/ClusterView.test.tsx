import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router-dom";
import ClusterView from "./ClusterView";
import * as provisionerHooks from "../../hooks/provisioner";
import { Cluster } from "../../types/provisioner";

jest.mock("../../hooks/provisioner");
jest.mock("../../components/base/Console", () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => <pre>{children}</pre>,
}));
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ id: "local" }),
}));

const mockUseCluster = provisionerHooks.useCluster as jest.MockedFunction<
  typeof provisionerHooks.useCluster
>;

const renderCluster = (cluster: Partial<Cluster>) => {
  mockUseCluster.mockReturnValue({
    loading: false,
    value: { name: "local", provisioner: "kubernetes", ...cluster } as Cluster,
  });
  render(
    <BrowserRouter>
      <ClusterView />
    </BrowserRouter>
  );
};

describe("ClusterView", () => {
  it("hides empty sections when the API sends null fields", () => {
    // the shape the API returns for a cluster without addresses, pools or custom data
    renderCluster({
      addresses: null,
      pools: null as unknown as string[],
      custom_data: null as unknown as Record<string, string>,
    });

    expect(screen.getByText("kubernetes")).toBeInTheDocument();
    expect(screen.queryByText("Addresses")).not.toBeInTheDocument();
    expect(screen.queryByText("Pools")).not.toBeInTheDocument();
    expect(screen.queryByText("Options (custom data)")).not.toBeInTheDocument();
  });

  it("shows addresses, pools and custom data as a table", () => {
    renderCluster({
      addresses: ["https://k8s.example.com"],
      pools: ["default"],
      custom_data: { "registry-insecure": "true" },
    });

    expect(screen.getByText("https://k8s.example.com")).toBeInTheDocument();
    expect(screen.getByText("default")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(
      screen.getByRole("rowheader", { name: "registry-insecure" })
    ).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "true" })).toBeInTheDocument();
  });
});
