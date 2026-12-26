import { useAsync } from "react-use";
import { useFetch } from "../contexts/auth";
import { Job, JobInfo } from "../types/jobs";
import { EnvironmentVar } from "../types/provisioner";
import { fetchList, useJSON } from "./fetchJSON";

const useJobs = () => {
  const fetch = useFetch();

  return useAsync(async () => {
    const jobs = await fetchList<Job>(fetch, `/jobs`, "jobs");
    return jobs.sort((a, b) =>
      a.name < b.name ? -1 : b.name < a.name ? 1 : 0
    );
  }, [fetch]);
};

const useJobInfo = (jobID: string) =>
  useJSON<JobInfo>(`/jobs/${jobID}`, `job: ${jobID}`);

const useJobEnvironmentVars = (job: string) =>
  useJSON<Array<EnvironmentVar>>(`/jobs/${job}/env`, "job environment");

export { useJobInfo, useJobs, useJobEnvironmentVars };
