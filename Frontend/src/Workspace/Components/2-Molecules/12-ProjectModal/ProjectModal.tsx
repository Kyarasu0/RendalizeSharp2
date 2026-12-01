import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import styles from "./ProjectModal.module.css";

interface Props {
  name: string;
  summary?: string;
  role?: string;
  startDate?: string;
  members?: string[];
  memberCount?: number;
  // 見せる用の画像の URL(なければ、出さない)
  iconUrl?: string | null;
  // 左の帯と同じ色
  color: string;
  onClose: () => void;
}

// 作品を押したときに出る、くわしい説明。Esc か、外側を押すと、閉じる
export const ProjectModal = ({
  name,
  summary,
  role,
  startDate,
  members,
  memberCount,
  iconUrl,
  color,
  onClose,
}: Props) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const container =
    document.querySelector("[data-theme-root]") ?? document.body;
  const memberText = members && members.length > 0 ? members.join(" / ") : null;

  return createPortal(
    <div className={styles.backdrop} data-print="hide" onPointerDown={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={name}
        style={{ "--project-color": color } as React.CSSProperties}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.closeButton}
          aria-label="閉じる"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>

        <header className={styles.header}>
          {iconUrl && <img className={styles.icon} src={iconUrl} alt="" />}
          <div className={styles.headings}>
            <h2 className={styles.name}>{name}</h2>
            {startDate && <span className={styles.date}>{startDate}</span>}
          </div>
        </header>

        {summary && <p className={styles.summary}>{summary}</p>}

        <dl className={styles.details}>
          {role && (
            <>
              <dt>Role</dt>
              <dd>{role}</dd>
            </>
          )}
          {(memberText || memberCount !== undefined) && (
            <>
              <dt>Members</dt>
              <dd>
                {memberCount !== undefined ? `${memberCount}人` : ""}
                {memberText ? `(${memberText})` : ""}
              </dd>
            </>
          )}
        </dl>
      </div>
    </div>,
    container,
  );
};
