import type { ComponentType } from "react";
import { Glow } from "../../Workspace/Theme/Cursors/Glow/Glow";
import { Laser } from "../../Workspace/Theme/Cursors/Laser/Laser";
import { Marker } from "../../Workspace/Theme/Cursors/Marker/Marker";
import { Sparkle } from "../../Workspace/Theme/Cursors/Sparkle/Sparkle";
import { TapRipple } from "../../Workspace/Theme/Cursors/TapRipple/TapRipple";

// Setting の cursor で選べる、カーソル
export const CursorsRegistry: Record<string, ComponentType> = {
  TapRipple,
  Laser,
  Glow,
  Sparkle,
  Marker,
};

// カーソルを乗せて動かす前提のもの(タッチの画面では、使えない)
export const HOVER_ONLY_CURSORS: ReadonlySet<string> = new Set(["Laser", "Glow", "Sparkle"]);
