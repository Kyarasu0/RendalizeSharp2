import { useState } from "react";
import type { ReactNode } from "react";
import { ConfirmModal } from "../../1-Atoms/15-ConfirmModal/ConfirmModal";

interface Props {
  // ボタンの文字と、見た目(呼ぶ側の CSS のクラス)
  label: string;
  className: string;
  // モーダルの題名と、説明、実行するボタンの文字
  title: string;
  message: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
}

// 押すと、確認のモーダルが出て、「実行する」を押したときだけ、実行するボタン
export const ConfirmButton = ({ label, className, title, message, confirmLabel, onConfirm }: Props) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setIsOpen(true)}>
        {label}
      </button>

      {isOpen && (
        <ConfirmModal
          title={title}
          confirmLabel={confirmLabel}
          onCancel={() => setIsOpen(false)}
          onConfirm={() => {
            setIsOpen(false);
            onConfirm();
          }}
        >
          {message}
        </ConfirmModal>
      )}
    </>
  );
};
