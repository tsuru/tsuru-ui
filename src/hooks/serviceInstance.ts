import { useAsync } from "react-use";
import { useState, useCallback } from "react";
import {
  ServiceInstanceInfo,
  ServiceItem,
  ServicePlan,
} from "../types/serviceInstance";
import { useFetch } from "../contexts/auth";
import { useAppStreamAction } from "./app";
import { truncateStream } from "./truncate";
import { readMessages } from "./stream";
import { useJSON, useList } from "./fetchJSON";

const useServiceInstance = (service: string, instance: string) =>
  useJSON<ServiceInstanceInfo>(
    `/services/${service}/instances/${instance}`,
    "service instance"
  );

const useServiceInstanceStatus = (service: string, instance: string) => {
  const fetch = useFetch();
  return useAsync(async () => {
    const response = await fetch(
      `/services/${service}/instances/${instance}/status`
    );
    if (response.status !== 200) {
      throw new Error(
        `could not fetch service instance, ${response.statusText} (${response.status})`
      );
    }

    return await response.text();
  }, [fetch, service, instance]);
};

const useServiceInstances = (service?: string) =>
  // any, as before: the views read fields that no type here describes.
  useList<any>(
    service
      ? `/services/instances?${new URLSearchParams({ service })}`
      : "/services/instances",
    "service instances"
  );

const useServices = () => useList<ServiceItem>("/services", "services");

const useServicePlans = (name: string) =>
  useJSON<Array<ServicePlan>>(`/services/${name}/plans`, "service plans");

const useServiceInstanceBind = (
  service: string,
  instance: string,
  app: string,
  noRestart: boolean,
  dryRun: boolean
) => {
  return useAppStreamAction(
    `/1.13/services/${service}/instances/${instance}/apps/${app}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ noRestart }),
    },
    dryRun
  );
};

const useServiceInstanceUnbind = () => {
  const fetch = useFetch();
  const [stream, setStream] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [success, setSuccess] = useState(false);

  const reset = useCallback(() => {
    setStream("");
    setLoading(false);
    setError(null);
    setSuccess(false);
  }, []);

  const unbind = useCallback(
    async (
      service: string,
      instance: string,
      app: string,
      noRestart: boolean
    ): Promise<boolean> => {
      setStream("");
      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        const response = await fetch(
          `/1.13/services/${service}/instances/${instance}/apps/${app}`,
          {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ noRestart }),
          }
        );

        if (response.status > 299) {
          const errorText = await response.text();
          throw new Error(
            errorText || `Failed to unbind: ${response.statusText}`
          );
        }

        await readMessages(response, (message) =>
          setStream((prev) => truncateStream(prev + message))
        );

        setLoading(false);
        setSuccess(true);
        return true;
      } catch (err) {
        setLoading(false);
        setError(err instanceof Error ? err : new Error("Unknown error"));
        return false;
      }
    },
    [fetch]
  );

  return { unbind, stream, loading, error, success, reset };
};

export {
  useServiceInstance,
  useServiceInstanceStatus,
  useServiceInstances,
  useServicePlans,
  useServices,
  useServiceInstanceBind,
  useServiceInstanceUnbind,
};
