import { icons } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// アイコンの名前(Rocket、Lightbulb など。lucide のアイコン)から、アイコンを探す
export const resolveIcon = (name: string | undefined): LucideIcon | null => {
  if (!name) return null;

  return (icons as Record<string, LucideIcon>)[name.trim()] ?? null;
};
