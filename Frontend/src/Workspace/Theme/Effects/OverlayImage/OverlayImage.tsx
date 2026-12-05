import { useEffect } from "react";
import type { CSSProperties } from "react";
import type { EffectProps } from "../../../../Core/ComponentTypes";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { parsePercent } from "../../../Functions/Effects/parsePercent";
import { useLatest } from "../../../Functions/Interaction/useLatest";
import { resolveAssetSrc } from "../../../Functions/Zip/assets";
import styles from "./OverlayImage.module.css";

const DEFAULT_DURATION_MS = 3000;
const DEFAULT_WIDTH = 0.25;

// 画像を、画面の好きな場所に、少しの間だけ出す(x、y は中心の場所、width は幅、duration は表示する時間、shake=on で揺らす)
export const OverlayImage = ({ props, onDone }: EffectProps) => {
  const onDoneRef = useLatest(onDone);
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;
  const src = resolveAssetSrc(props.src, assetUrls, import.meta.env.BASE_URL);
  const duration = Number(props.duration) || DEFAULT_DURATION_MS;

  useEffect(() => {
    if (src === null) console.warn("OverlayImage には、src(画像)を指定してください");

    const timer = window.setTimeout(() => onDoneRef.current(), src === null ? 0 : duration);
    return () => window.clearTimeout(timer);
  }, [src, duration, onDoneRef]);

  if (src === null) return null;

  const imageStyle = {
    left: `${parsePercent(props.x, 0.5) * 100}%`,
    top: `${parsePercent(props.y, 0.5) * 100}%`,
    width: `${parsePercent(props.width, DEFAULT_WIDTH) * 100}%`,
    "--duration": `${duration}ms`,
  } as CSSProperties;

  const className = props.shake === "on" ? `${styles.overlayImage} ${styles.shake}` : styles.overlayImage;

  return <img className={className} src={src} alt="" style={imageStyle} />;
};
