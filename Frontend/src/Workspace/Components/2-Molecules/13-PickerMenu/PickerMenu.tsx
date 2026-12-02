import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import styles from "./PickerMenu.module.css";

export interface PickerOption {
  value: string;
  label: string;
}

interface Props {
  // ボタンの左に出すアイコン
  icon: ReactNode;
  // 何も選ばれていないときの、ボタンの文字
  placeholder: string;
  options: PickerOption[];
  // 選ばれている値(なければ null)
  value: string | null;
  onSelect: (value: string) => void;
  ariaLabel: string;
  // 縦幅を大きくするか(スライドモードの左下で使う)
  isLarge?: boolean;
  // 狭い場所では、幅をおさえる
  isCompact?: boolean;
  // 一覧を、ボタンの上に開くか(画面の下に置くとき)
  opensUpward?: boolean;
}

// ボタンを押すと、選択肢の一覧が開くメニュー(zip や、zip の中の md を選ぶのに使う)。外を押すか、Esc で閉じる
export const PickerMenu = ({
  icon,
  placeholder,
  options,
  value,
  onSelect,
  ariaLabel,
  isLarge = false,
  isCompact = false,
  opensUpward = false,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("pointerdown", closeOnOutside);
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      window.removeEventListener("pointerdown", closeOnOutside);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const currentLabel =
    options.find((option) => option.value === value)?.label ?? placeholder;

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        type="button"
        className={`${isLarge ? styles.largeButton : styles.button} ${isCompact ? styles.compact : ""}`}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={currentLabel}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className={styles.icon}>{icon}</span>
        <span className={styles.label}>{currentLabel}</span>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </button>

      {isOpen && (
        <ul
          className={opensUpward ? styles.upwardList : styles.list}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map((option) => (
            <li key={option.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={
                  option.value === value ? styles.activeOption : styles.option
                }
                onClick={() => {
                  setIsOpen(false);
                  onSelect(option.value);
                }}
              >
                <span className={styles.check}>
                  {option.value === value && <Check aria-hidden="true" />}
                </span>
                <span className={styles.optionLabel}>{option.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
