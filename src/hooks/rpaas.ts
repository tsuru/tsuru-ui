import { RPaasInfo } from "../types/rpaas";
import { useJSON } from "./fetchJSON";

const useRPaaSInfo = (service: string, instance: string) =>
  useJSON<RPaasInfo>(
    `/1.20/services/${service}/resources/${instance}/info`,
    "rpaas instance"
  );

export { useRPaaSInfo };
