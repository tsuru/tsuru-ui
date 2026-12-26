/// <reference types="vite/client" />
/// <reference types="vitest/globals" />

declare module "*.svg" {
  import { FunctionComponent, SVGProps } from "react";

  export const ReactComponent: FunctionComponent<SVGProps<SVGSVGElement>>;
}
