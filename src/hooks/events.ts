import { useCallback, useState } from "react";
import { useAsync } from "react-use";
import { useFetch } from "../contexts/auth";
import {
  TsuruEvent,
  TsuruEventInfo,
  TsuruEventKind,
  eventsPerPage,
} from "../types/events";
import { DependencyList } from "react";
import { fetchList, useJSON } from "./fetchJSON";

type eventsFilter = {
  job?: string;
  app?: string;
  service?: string;
  kind?: string;
  genericTarget: string;
  owner?: string;
};

const useTsuruEventsPage = (
  page: number,
  orderColumn: string,
  orderDirection: string,
  filter: eventsFilter,
  deps?: DependencyList
) => {
  const skip = (page - 1) * eventsPerPage;

  let sort: string = orderColumn;
  if (orderDirection === "desc") {
    sort = `-${sort}`;
  }

  const params: Record<string, any> = {
    skip,
    sort,
    limit: eventsPerPage,
  };

  if (filter.app) {
    params["target.type"] = "app";
    params["target.value"] = filter.app;
  }

  if (filter.job) {
    params["target.type"] = "job";
    params["target.value"] = filter.job;
  }

  if (filter.service) {
    params["target.type"] = "service-instance";
    params["target.value"] = filter.service;
  }

  if (filter.genericTarget) {
    params["target.value"] = filter.genericTarget;
  }

  if (filter.owner) {
    params["ownerName"] = filter.owner;
  }

  if (filter.kind) {
    params["kindname"] = filter.kind;
  }

  const path = `/events?${new URLSearchParams(params).toString()}`;

  const fetch = useFetch();
  return useAsync(
    () => fetchList<TsuruEvent>(fetch, path, "events"),
    [fetch, path, ...(deps || [])]
  );
};

const useTsuruEvent = (eventID: string) =>
  useJSON<TsuruEventInfo>(`/events/${eventID}`, "event");

const useTsuruEventKinds = () =>
  useJSON<Array<TsuruEventKind>>(`/events/kinds`, "event kinds");

const useCancelEvent = () => {
  const fetch = useFetch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [success, setSuccess] = useState(false);

  const cancelEvent = useCallback(
    async (eventID: string, reason: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      setSuccess(false);

      try {
        const response = await fetch(`/events/${eventID}/cancel`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason }),
        });

        if (response.status > 299) {
          throw new Error(
            `could not cancel event, ${response.statusText} (${response.status})`
          );
        }

        setSuccess(true);
        return true;
      } catch (err) {
        setError(err as Error);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [fetch]
  );

  const reset = useCallback(() => {
    setError(null);
    setSuccess(false);
  }, []);

  return { cancelEvent, loading, error, success, reset };
};

export {
  useTsuruEventsPage,
  useTsuruEvent,
  useTsuruEventKinds,
  useCancelEvent,
};
