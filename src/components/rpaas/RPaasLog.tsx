import { FunctionComponent, useMemo } from "react";
import rpaasStreamer from "../../logStreamers/rpaas";
import config from "../../config";
import LogView from "../logs/LogView";

type RPaasLogProps = {
  pool: string;
  service: string;
  instance: string;
};

const RPaasLog: FunctionComponent<RPaasLogProps> = ({
  pool,
  service,
  instance,
}) => {
  const target = useMemo(() => ({ service, instance }), [service, instance]);

  return (
    <LogView
      streamer={rpaasStreamer}
      target={target}
      primaryKey="pod"
      secondaryKey="container"
      cloudProviderLog={(filter) =>
        config.cloudProviderLogsForRPaaS
          ? config.cloudProviderLogsForRPaaS(
              pool,
              service,
              instance,
              filter.pod,
              filter.container
            )
          : ""
      }
    />
  );
};

export default RPaasLog;
