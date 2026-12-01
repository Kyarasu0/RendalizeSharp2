import { computeSlideSize } from "../Export/exportLayout";
import type { SlideSize } from "../Export/exportLayout";
import { parseAspectRatio } from "./parseAspectRatio";

// スライドを組むときの、固定の幅(この大きさで組んで、画面に合わせて拡大縮小する)
export const SLIDE_DESIGN_WIDTH = 960;

// Setting の縦横比から、スライド1枚の大きさ(px)を決める
export const resolveSlideSize = (slideSetting: Record<string, string>): SlideSize =>
  computeSlideSize(parseAspectRatio(slideSetting.aspectRatio), SLIDE_DESIGN_WIDTH);
