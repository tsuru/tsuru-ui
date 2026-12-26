import { useJSON } from "./fetchJSON";

type Plan = {
  name: string;
};

const usePlans = () => useJSON<Array<Plan>>(`/plans`, "plans");

export { usePlans };
