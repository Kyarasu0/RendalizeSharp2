import type { TransitionComponent } from "../ComponentTypes";
import { Fade } from "../../Workspace/Theme/Transitions/Fade/Fade";

export const TransitionsRegistry: Record<string, TransitionComponent> = {
  Fade,
};
