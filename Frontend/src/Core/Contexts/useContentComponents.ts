import { useMemo } from "react";
import type { ContentComponent } from "../ComponentTypes";
import { ComponentsRegistry } from "../Registries/ComponentsRegistry";
import { useOptionalZip } from "./ZipContext";

// md から呼べるコンポーネント(組み込み + zip の部品。同じ名前なら、zip の部品が優先)
export const useContentComponents = (): Record<string, ContentComponent> => {
  const zipComponents = useOptionalZip()?.bundle?.components;

  return useMemo(
    () => (zipComponents ? { ...ComponentsRegistry, ...zipComponents } : ComponentsRegistry),
    [zipComponents],
  );
};
