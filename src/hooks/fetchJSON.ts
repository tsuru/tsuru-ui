import { useAsync } from "react-use";
import { Fetcher, useFetch } from "../contexts/auth";

const parse = async <T>(response: Response, what: string): Promise<T> => {
  if (response.status > 299) {
    throw new Error(
      `could not fetch ${what}, ${response.statusText} (${response.status})`
    );
  }
  return response.json();
};

// GET one resource. `what` names it in the error message.
const fetchJSON = async <T>(
  fetch: Fetcher,
  path: string,
  what: string
): Promise<T> => parse<T>(await fetch(path), what);

// GET a list. tsuru answers 204 with no body when the list is empty.
const fetchList = async <T>(
  fetch: Fetcher,
  path: string,
  what: string
): Promise<T[]> => {
  const response = await fetch(path);
  return response.status === 204 ? [] : parse<T[]>(response, what);
};

// The path holds every parameter, so it is the only dependency a caller
// needs. A change of reloadKey loads the data again.
const useJSON = <T>(path: string, what: string, reloadKey?: unknown) => {
  const fetch = useFetch();
  return useAsync(
    () => fetchJSON<T>(fetch, path, what),
    [fetch, path, reloadKey]
  );
};

const useList = <T>(path: string, what: string, reloadKey?: unknown) => {
  const fetch = useFetch();
  return useAsync(
    () => fetchList<T>(fetch, path, what),
    [fetch, path, reloadKey]
  );
};

export { fetchJSON, fetchList, useJSON, useList };
