const NARROW_WIDTH_PX = 600;

// スマホを縦に持っているか(幅が狭くて、縦に長い)。スライドは横長なので、横向きのほうが大きく見える
export const isPortraitNarrow = (width: number, height: number): boolean =>
  width < NARROW_WIDTH_PX && height > width;
