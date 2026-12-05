import { useEffect } from "react";
import type { EffectProps } from "../../../../Core/ComponentTypes";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { useLatest } from "../../../Functions/Interaction/useLatest";
import { resolveAssetSrc } from "../../../Functions/Zip/assets";

// 音のファイルを鳴らす(src は、zip の中のファイルの名前でもよい。volume は 0〜1)
export const Sound = ({ props, onDone }: EffectProps) => {
  const onDoneRef = useLatest(onDone);
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;
  const src = resolveAssetSrc(props.src, assetUrls, import.meta.env.BASE_URL);
  const volume = Number(props.volume);

  useEffect(() => {
    if (src === null) {
      console.warn("Sound には、src(音のファイル)を指定してください");
      onDoneRef.current();
      return;
    }

    const audio = new Audio(src);
    audio.volume = Number.isFinite(volume) && props.volume !== undefined ? Math.min(Math.max(volume, 0), 1) : 1;
    audio.addEventListener("ended", () => onDoneRef.current());
    audio.addEventListener("error", () => {
      console.warn(`音を読み込めませんでした: ${src}`);
      onDoneRef.current();
    });

    audio.play().catch((error: unknown) => {
      // 片づけで止めたための中断は、失敗ではない(開発中の二重実行でも起きる。終わったと知らせると、次の効果が早く始まる)
      if (error instanceof DOMException && error.name === "AbortError") return;

      console.warn("音を鳴らせませんでした", error);
      onDoneRef.current();
    });

    return () => audio.pause();
  }, [src, volume, props.volume, onDoneRef]);

  return null;
};
