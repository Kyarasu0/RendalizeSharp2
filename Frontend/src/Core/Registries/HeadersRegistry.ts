import type { HeaderComponent } from "../ComponentTypes";
import { NormalHeader } from "../../Workspace/Theme/Headers/NormalHeader/NormalHeader";

export const HeadersRegistry: Record<string, HeaderComponent> = {
  NormalHeader,
};
