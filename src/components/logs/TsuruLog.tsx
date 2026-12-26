import { FunctionComponent, useMemo } from "react";
import { App } from "../../types/app";
import { Job } from "../../types/jobs";
import appStreamer from "../../logStreamers/app";
import config from "../../config";
import LogView from "./LogView";

type TsuruLogProps = {
  app?: App;
  job?: Job;
};

const TsuruLog: FunctionComponent<TsuruLogProps> = ({ app, job }) => {
  const appName = app?.name;
  const jobName = job?.name;
  const target = useMemo(
    () => ({ app: appName, job: jobName }),
    [appName, jobName]
  );

  return (
    <LogView
      streamer={appStreamer}
      target={target}
      primaryKey="source"
      secondaryKey="unit"
      clickable={!!app}
      secondaryHidesPrimary
      cloudProviderLog={(filter) => {
        if (config.cloudProviderLogsForJob && job) {
          return config.cloudProviderLogsForJob(job);
        }
        if (config.cloudProviderLogsForAppUnit && app) {
          return config.cloudProviderLogsForAppUnit(app, filter.unit);
        }
        return "";
      }}
    />
  );
};

export default TsuruLog;
