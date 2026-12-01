import type { CSSProperties } from "react";
import type { BackgroundProps } from "../../../../Core/ComponentTypes";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { parsePercent } from "../../../Functions/Effects/parsePercent";
import { resolveAssetSrc } from "../../../Functions/Zip/assets";
import styles from "./ImageBackground.module.css";

const DEFAULT_DIM = 0.35;

// 画像の背景(Setting に ImageBackground(src=a.png, dim=0.4) と書く。dim は、文字が読めるよう、画像に重ねる色の濃さ)
export const ImageBackground = ({ props }: BackgroundProps) => {
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;
  const src = resolveAssetSrc(props.src, assetUrls, import.meta.env.BASE_URL);

  const backgroundStyle = {
    "--background-image": src === null ? "none" : `url("${src.replace(/["\\\\\n]/g, "")}")`,
    "--dim": parsePercent(props.dim, DEFAULT_DIM),
  } as CSSProperties;

  return <div className={styles.imageBackground} style={backgroundStyle} aria-hidden="true" />;
};
