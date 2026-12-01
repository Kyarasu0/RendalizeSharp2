import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import * as lucide from "lucide-react";
import { useTheme } from "../../../Core/Contexts/ThemeContext";
import { renderIcon } from "../Icon/renderIcon";
import { resolveColor } from "../Palette/resolveColor";
import { resolvePaletteValue } from "../Palette/resolvePaletteValue";
import type { ModuleHost } from "./compileComponents";

// zip の部品が import できるもの
//   react、lucide-react
//   rendalize: useTheme(選んだパレットなど)、resolveColor、resolvePaletteValue、renderIcon
export const createModuleHost = (): ModuleHost => ({
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "lucide-react": lucide,
  rendalize: { useTheme, resolveColor, resolvePaletteValue, renderIcon },
});
