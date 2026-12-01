export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// 点(x, y)が、枠から margin 以内にあるか(枠の中も含む)
export const isPointerNear = (box: Box, x: number, y: number, margin: number): boolean =>
  x >= box.left - margin &&
  x <= box.right + margin &&
  y >= box.top - margin &&
  y <= box.bottom + margin;
