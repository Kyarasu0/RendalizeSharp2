import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./FitBox.module.css";

interface Props {
  children: ReactNode;
  // これが変わったら、縮め具合を最初からやり直す(ページが変わったとき)
  resetKey: string;
}

const MIN_SCALE = 0.4;
const MAX_TRIES = 6;

// 中身が、枠の高さを超えたときだけ、全体を縮めて 1 枚に収める。
// 縮めた分、中身は広い枠の中で並べ直されるので、さらに収まりやすくなる。
export const FitBox = ({ children, resetKey }: Props) => {
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    const apply = (scale: number) => {
      inner.style.width = `${100 / scale}%`;
      inner.style.height = `${100 / scale}%`;
      inner.style.transform = `scale(${scale})`;
    };

    const fit = () => {
      let scale = 1;
      apply(scale);

      for (let tries = 0; tries < MAX_TRIES; tries += 1) {
        const overflowRatio = inner.scrollHeight / inner.clientHeight;
        if (overflowRatio <= 1.005 || scale <= MIN_SCALE) break;

        scale = Math.max(MIN_SCALE, (scale / overflowRatio) * 0.99);
        apply(scale);
      }
    };

    fit();

    // フォントの読み込みで高さが変わることがあるので、読み込みが終わったら、もう一度やる
    let isCancelled = false;
    void document.fonts.ready.then(() => {
      if (!isCancelled) fit();
    });

    return () => {
      isCancelled = true;
    };
  }, [resetKey]);

  return (
    <div className={styles.fitBox}>
      <div ref={innerRef} className={styles.inner}>
        {children}
      </div>
    </div>
  );
};
