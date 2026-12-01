import { createElement } from "react";
import type { ReactElement } from "react";
import type { LucideIcon } from "lucide-react";
import { resolveIcon } from "./resolveIcon";

// アイコンの名前から、アイコンを描く(ない名前は、fallback のアイコン。それもなければ null)
export const renderIcon = (
  name: string | undefined,
  className: string,
  fallback?: LucideIcon,
): ReactElement | null => {
  const icon = resolveIcon(name) ?? fallback ?? null;

  return icon ? createElement(icon, { className, "aria-hidden": true }) : null;
};
