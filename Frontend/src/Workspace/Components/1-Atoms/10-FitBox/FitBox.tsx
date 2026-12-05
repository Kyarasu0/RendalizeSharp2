import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./FitBox.module.css";

interface Props {
  children: ReactNode;
  // これが変わったら、縮め具合を最初からやり直す(ページが変わったとき)
  resetKey: string;
  // false のときは、縮めない(はみ出す分は、そのまま下にはみ出す)
  isEnabled?: boolean;
}

const MIN_SCALE = 0.4;
const MAX_TRIES = 12;

// 中身が、枠の高さを超えたときだけ、中身を縮めて収める(isEnabled が false のときは縮めない)。
// 縮めた分、中身は広い枠の中で並べ直されるので、さらに収まりやすくなる。
export const FitBox = ({ children, resetKey, isEnabled = true }: Props) => {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    if (!inner || !isEnabled) return;

    const apply = (scale: number) => {
      inner.style.width = `${100 / scale}%`;
      inner.style.height = `${100 / scale}%`;
      inner.style.transform = `scale(${scale})`;
    };

    // 中身の高さが、枠の中(余白を除いた高さ)の何倍か(1 を超えたら、はみ出している)。
    // 上にも下にも、はみ出しを見る(中央寄せだと、上にもはみ出す)。
    // 見る枠は、ページ全体と、data-fit-bounds を付けた枠(カードなど)。
    // 領域の枠(container-type)は、はみ出しを親に伝えないので、中の要素を1つずつ見る
    const measureOverflowRatio = (): number => {
      const boundsList = [inner, ...inner.querySelectorAll<HTMLElement>("[data-fit-bounds]")];
      let ratio = 1;

      for (const bounds of boundsList) {
        const box = bounds.getBoundingClientRect();
        const style = getComputedStyle(bounds);
        const scaleY = bounds.offsetHeight > 0 ? box.height / bounds.offsetHeight : 1;
        const padding = (parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)) * scaleY;
        const availableHeight = box.height - padding;
        if (availableHeight <= 0) continue;

        let top = Infinity;
        let bottom = -Infinity;
        bounds.querySelectorAll("*").forEach((element) => {
          const rect = element.getBoundingClientRect();
          if (rect.height <= 0) return;

          top = Math.min(top, rect.top);
          bottom = Math.max(bottom, rect.bottom);
        });
        if (bottom < top) continue;

        ratio = Math.max(ratio, (bottom - top) / availableHeight);
      }

      return ratio;
    };

    const fit = () => {
      let scale = 1;
      apply(scale);

      for (let tries = 0; tries < MAX_TRIES; tries += 1) {
        const overflowRatio = measureOverflowRatio();
        if (overflowRatio <= 1.015 || scale <= MIN_SCALE) break;

        scale = Math.max(MIN_SCALE, (scale / overflowRatio) * 0.99);
        apply(scale);
      }
    };

    fit();

    // 中身が変わったとき(データの読み込み、画像の読み込み、フォントの読み込み)も、もう一度やる。
    // 縮めたこと自体では変わらないように、style の変化は見ない
    let isCancelled = false;
    let frameId = 0;
    const scheduleFit = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        if (!isCancelled) fit();
      });
    };

    const observer = new MutationObserver(scheduleFit);
    observer.observe(inner, { childList: true, subtree: true, characterData: true });

    // 枠の大きさが変わったとき(画面の大きさが変わったとき)も、縮め直す
    const resizeObserver = new ResizeObserver(scheduleFit);
    if (outerRef.current) resizeObserver.observe(outerRef.current);
    inner.addEventListener("load", scheduleFit, true);
    void document.fonts.ready.then(scheduleFit);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      resizeObserver.disconnect();
      inner.removeEventListener("load", scheduleFit, true);
    };
  }, [resetKey, isEnabled]);

  return (
    <div ref={outerRef} className={styles.fitBox}>
      <div ref={innerRef} className={styles.inner}>
        {children}
      </div>
    </div>
  );
};
