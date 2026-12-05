import { useEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, PointerEvent, ReactNode } from "react";
import styles from "./ExpandButton.module.css";

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  // 円形のときに見せるアイコン
  icon: ReactNode;
  // ボタンの下に出す説明(例: 「Web モード」)
  label: string;
  // 説明を出したままにする(メニューを開いている間など)
  isExpanded?: boolean;
  // 伸びない(円形のアイコンだけのまま。前へ、次へのように、説明が要らないボタン用)。label は、読み上げ用に残る
  isFixed?: boolean;
}

// タップで伸びたあと、元に戻るまでの時間
const TAP_EXPAND_MS = 1800;

// 普通は円形のアイコンだけ。hover で、ボタンの下に、アイコン + 説明が、ふわっと出る(ボタンは伸びない)。出たとき、ボタンのアイコンが跳ねて、左右に3回揺れる。
// hover のない画面(タッチ)では、タップした瞬間に伸びて揺れる
export const ExpandButton = ({
  icon,
  label,
  isExpanded = false,
  isFixed = false,
  className,
  onPointerDown,
  disabled,
  ...rest
}: Props) => {
  const [isTapped, setIsTapped] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.pointerType === "mouse" || disabled || isFixed) return;

    setIsTapped(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsTapped(false), TAP_EXPAND_MS);
  };

  const classNames = [
    styles.button,
    isFixed ? styles.fixed : "",
    !isFixed && (isExpanded || isTapped) ? styles.expanded : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      aria-label={label}
      {...rest}
      disabled={disabled}
      className={classNames}
      onPointerDown={handlePointerDown}
    >
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      {!isFixed && (
        <span className={styles.label} aria-hidden="true">
          <span className={styles.labelIcon}>{icon}</span>
          {label}
        </span>
      )}
    </button>
  );
};
