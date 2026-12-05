import { createContext, useContext } from "react";
import type { ZipBundle } from "../../Workspace/Functions/Zip/buildZipBundle";

// loading: 保存した zip を探している / idle: zip がない / ready: zip を使っている
// awaiting-confirmation: コードを含む zip の、確認待ち
export type ZipStatus = "loading" | "idle" | "ready" | "awaiting-confirmation";

export interface PendingZip {
  fileName: string;
  codeFileNames: string[];
}

export interface ZipState {
  status: ZipStatus;
  bundle: ZipBundle | null;
  pending: PendingZip | null;
  // 読み込めなかったときの、理由
  message: string | null;
  // ブラウザに保存してある zip の名前(選び直せる)
  savedNames: string[];
  // 保存してある zip を選んで、使い始める
  select: (fileName: string) => Promise<void>;
  upload: (file: File) => Promise<void>;
  // 新しい zip を作る(Settings/default.md と Markdowns/index.md が入っている)。作った zip の名前を返す
  createNew: () => Promise<string>;
  // 保存してある zip を消す(使っている zip なら、クリアと同じ)
  remove: (fileName: string) => Promise<void>;
  confirmPending: () => Promise<void>;
  cancelPending: () => void;
  clear: () => Promise<void>;
  // zip の中のコードを書き換える(部品を作り直して、zip も保存し直す)
  updateCode: (path: string, text: string) => Promise<void>;
  // zip の中のファイルの中身を、書き換える(なければ作る)
  writeFile: (path: string, text: string) => Promise<void>;
  // ファイルか、フォルダ(その中のすべて)を消す
  deletePath: (path: string) => Promise<void>;
  // ファイルか、フォルダの path を変える。同じ名前があれば false
  renamePath: (from: string, to: string) => Promise<boolean>;
  // 空のフォルダを作る。同じ名前があれば false
  createFolder: (path: string) => Promise<boolean>;
  // 画像などのファイルを、zip に足す(zip がないときは、新しく作る)
  addAsset: (path: string, bytes: Uint8Array) => Promise<void>;
}

export const ZipContext = createContext<ZipState | null>(null);

export const useZip = (): ZipState => {
  const zip = useContext(ZipContext);

  if (!zip) {
    throw new Error("ZipProvider の中で使ってください");
  }

  return zip;
};

// ZipProvider の外でも使えるときの読み方(zip がなければ null)
export const useOptionalZip = (): ZipState | null => useContext(ZipContext);
