import type { BackgroundComponent } from "../ComponentTypes";
import { Aurora } from "../../Workspace/Theme/Backgrounds/Aurora/Aurora";
import { ImageBackground } from "../../Workspace/Theme/Backgrounds/ImageBackground/ImageBackground";
import { WhiteGrid } from "../../Workspace/Theme/Backgrounds/WhiteGrid/WhiteGrid";

export const BackgroundsRegistry: Record<string, BackgroundComponent> = {
  Aurora,
  WhiteGrid,
  ImageBackground,
};
