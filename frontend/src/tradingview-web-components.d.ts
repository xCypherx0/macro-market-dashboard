import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      "tv-economic-map": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        locale?: string;
        theme?: "auto" | "dark" | "light";
      };
    }
  }
}
