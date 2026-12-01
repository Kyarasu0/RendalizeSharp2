import { useEffect, useState } from "react";
import { useOptionalZip } from "../../../Core/Contexts/ZipContext";
import { resolveAssetSrc } from "../Zip/assets";

interface JsonState {
  url: string;
  data: unknown;
  error: string | null;
}

export interface JsonResult {
  data: unknown;
  // 読み込み中は false、読み込めたか失敗したら true
  isDone: boolean;
  error: string | null;
}

// JSON のファイル(zip の中のファイル、または公開しているファイル)を読む
export const useJson = (src: string | undefined): JsonResult => {
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;
  const url = resolveAssetSrc(src, assetUrls, import.meta.env.BASE_URL);
  const [state, setState] = useState<JsonState | null>(null);

  useEffect(() => {
    if (url === null) return;

    let isCancelled = false;

    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!isCancelled) setState({ url, data, error: null });
      })
      .catch((error: unknown) => {
        if (!isCancelled) {
          setState({ url, data: null, error: error instanceof Error ? error.message : String(error) });
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [url]);

  if (url === null) return { data: null, isDone: true, error: "json=ファイルの名前 を書いてください" };
  if (state === null || state.url !== url) return { data: null, isDone: false, error: null };

  return { data: state.data, isDone: true, error: state.error };
};
