import type { EffectComponent } from "../ComponentTypes";
import { Confetti } from "../../Workspace/Theme/Effects/Confetti/Confetti";
import { DrumRoll } from "../../Workspace/Theme/Effects/DrumRoll/DrumRoll";
import { OverlayImage } from "../../Workspace/Theme/Effects/OverlayImage/OverlayImage";
import { Sound } from "../../Workspace/Theme/Effects/Sound/Sound";

// Setting の keys の表で呼べる、効果
export const EffectsRegistry: Record<string, EffectComponent> = {
  Confetti,
  DrumRoll,
  OverlayImage,
  Sound,
};
