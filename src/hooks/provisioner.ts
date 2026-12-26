import { Cluster, Platform, Pool } from "../types/provisioner";
import { useJSON, useList } from "./fetchJSON";

const usePlatforms = () => useList<Platform>(`/platforms`, "platforms");

const usePools = () => useList<Pool>(`/pools`, "pools");

const usePool = (poolID: string) => useJSON<Pool>(`/pools/${poolID}`, "pool");

const useClusters = () => useList<Cluster>("/provisioner/clusters", "clusters");

const useCluster = (clusterID: string) =>
  useJSON<Cluster>(`/provisioner/clusters/${clusterID}`, "cluster");

export { usePlatforms, usePools, usePool, useClusters, useCluster };
