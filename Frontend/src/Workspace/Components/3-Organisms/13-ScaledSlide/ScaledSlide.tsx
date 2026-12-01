import { useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { SlideSize } from "../../../Functions/Export/exportLayout";
import { useElementWidth } from "../../../Functions/Interaction/useElementWidth";
import styles from "./ScaledSlide.module.css";

interface Props {
  size: SlideSize;
  // ナビゲーション(#page-3 など)で飛べるようにする id
  id: string;
  children: ReactNode;
}

// スライド1枚分の枠を、幅いっぱいに広げて、固定の大きさで組んだ中身を、幅に合わせて拡大縮小する
// (Web モードは、スライドモードを縦に並べたもの)
export const ScaledSlide = ({ size, id, children }: Props) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(frameRef);
  const scale = width > 0 ? width / size.width : 1;

  return (
    <div
      ref={frameRef}
      id={id}
      className={styles.frame}
      style={{ aspectRatio: `${size.width} / ${size.height}` }}
    >
      <div
        className={styles.canvas}
        style={{ width: size.width, height: size.height, "--scale": scale } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
};
