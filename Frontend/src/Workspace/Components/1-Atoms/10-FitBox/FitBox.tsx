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

    // 中身の一番下が、枠の高さの何倍の位置にあるか(1 を超えたら、はみ出している)。
    // 見る枠は、ページ全体と、data-fit-bounds を付けた枠(カードなど)。
    // 領域の枠(container-type)は、はみ出しを親に伝えないので、中の要素を1つずつ見る
    const measureOverflowRatio = (): number => {
      const boundsList = [inner, ...inner.querySelectorAll<HTMLElement>("[data-fit-bounds]")];
      let ratio = 1;

      for (const bounds of boundsList) {
        const box = bounds.getBoundingClientRect();
        if (box.height === 0) continue;

        let bottom = box.bottom;
        bounds.querySelectorAll("*").forEach((element) => {
          const rect = element.getBoundingClientRect();
          if (rect.height > 0 && rect.bottom > bottom) bottom = rect.bottom;
        });

        ratio = Math.max(ratio, (bottom - box.top) / box.height);
      }

      return ratio;
    };

    const fit = () => {
      let scale = 1;
      apply(scale);

      for (let tries = 0; tries < MAX_TRIES; tries += 1) {
        const overflowRatio = measureOverflowRatio();
        if (overflowRatio <= 1.005 || scale <= MIN_SCALE) break;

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
    inner.addEventListener("load", scheduleFit, true);
    void document.fonts.ready.then(scheduleFit);

    return () => {
      isCancelled = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      inner.removeEventListener("load", scheduleFit, true);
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
