import { useMemo } from "react";
import type { ComponentType } from "react";
import type {
  BackgroundComponent,
  EffectComponent,
  HeaderComponent,
  RemoteComponent,
  TitleComponent,
  TransitionComponent,
} from "../ComponentTypes";
import { BackgroundsRegistry } from "../Registries/BackgroundsRegistry";
import { CursorsRegistry } from "../Registries/CursorsRegistry";
import { EffectsRegistry } from "../Registries/EffectsRegistry";
import { HeadersRegistry } from "../Registries/HeadersRegistry";
import { RemotesRegistry } from "../Registries/RemotesRegistry";
import { TitlesRegistry } from "../Registries/TitlesRegistry";
import { TransitionsRegistry } from "../Registries/TransitionsRegistry";
import { useOptionalZip } from "./ZipContext";

export interface ThemeParts {
  titles: Record<string, TitleComponent>;
  backgrounds: Record<string, BackgroundComponent>;
  headers: Record<string, HeaderComponent>;
  remotes: Record<string, RemoteComponent>;
  transitions: Record<string, TransitionComponent>;
  cursors: Record<string, ComponentType>;
  effects: Record<string, EffectComponent>;
}

// Setting の title、background、header、remote、transition、cursor、keys で選べる部品
// (組み込み + zip の部品。同じ名前なら、zip の部品が優先。zip の部品は、選んだ場所に合った props を受け取る)
export const useThemeParts = (): ThemeParts => {
  const zipComponents = useOptionalZip()?.bundle?.components;

  return useMemo(() => {
    const extra = (zipComponents ?? {}) as Record<string, never>;

    return {
      titles: { ...TitlesRegistry, ...extra },
      backgrounds: { ...BackgroundsRegistry, ...extra },
      headers: { ...HeadersRegistry, ...extra },
      remotes: { ...RemotesRegistry, ...extra },
      transitions: { ...TransitionsRegistry, ...extra },
      cursors: { ...CursorsRegistry, ...extra },
      effects: { ...EffectsRegistry, ...extra },
    };
  }, [zipComponents]);
};
