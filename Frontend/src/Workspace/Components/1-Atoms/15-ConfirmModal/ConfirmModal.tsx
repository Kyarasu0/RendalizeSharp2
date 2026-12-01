import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./ConfirmModal.module.css";

interface Props {
  title: string;
  // 説明の文章
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// 「本当に実行するか」を確かめる、画面の中央のモーダル。Esc か、外側を押すと、やめる。
// 色のパレットの変数を使えるよう、テーマの枠の中に出す
export const ConfirmModal = ({ title, children, confirmLabel, onConfirm, onCancel }: Props) => {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // うっかり実行しないよう、最初に選ばれているのは、「やめる」
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const container = document.querySelector("[data-theme-root]") ?? document.body;

  return createPortal(
    <div className={styles.backdrop} data-print="hide" onPointerDown={onCancel}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <h2 className={styles.title}>{title}</h2>
        <div className={styles.message}>{children}</div>

        <div className={styles.actions}>
          <button ref={cancelButtonRef} type="button" className={styles.cancelButton} onClick={onCancel}>
            やめる
          </button>
          <button type="button" className={styles.confirmButton} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    container,
  );
};
