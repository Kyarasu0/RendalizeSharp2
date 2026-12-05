import { strToU8, zipSync } from "fflate";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ZipContext } from "../../../Core/Contexts/ZipContext";
import type {
  PendingZip,
  ZipState,
  ZipStatus,
} from "../../../Core/Contexts/ZipContext";
import { buildZipBundle } from "../../Functions/Zip/buildZipBundle";
import type { ZipBundle } from "../../Functions/Zip/buildZipBundle";
import { classifyZip } from "../../Functions/Zip/classifyZip";
import type { ZipContents } from "../../Functions/Zip/classifyZip";
import { createModuleHost } from "../../Functions/Zip/moduleHost";
import { readZip } from "../../Functions/Zip/readZip";
import {
  clearEditsWithPrefix,
  markdownEditKey,
} from "../../Functions/Editor/editStorage";
import { pickMainMarkdown } from "../../Functions/Zip/assets";
import {
  addFolderMark,
  deletePathFromFiles,
  renamePathInFiles,
} from "../../Functions/Editor/fileTree";
import {
  DEFAULT_SETTING_NAME,
  SettingSourcesRegistry,
} from "../../../Core/Registries/SettingsRegistry";
import {
  buildNewZipFiles,
  NEW_ZIP_MARKDOWN_PATH,
  nextZipName,
} from "../../Functions/Zip/newZip";
import type { ZipFiles } from "../../Functions/Zip/readZip";
import { navigateToFile } from "../../Functions/Interaction/useLocationSearch";
import {
  clearZip,
  listZipNames,
  loadZip,
  saveZip,
} from "../../Functions/Zip/zipStorage";

interface Props {
  children: ReactNode;
}

interface Snapshot {
  status: ZipStatus;
  bundle: ZipBundle | null;
  pending: PendingZip | null;
  message: string | null;
}

// 確認待ちの zip(確認が済むまで、コードは動かさない)
interface PendingData {
  fileName: string;
  bytes: Uint8Array;
  contents: ZipContents;
}

// 画像だけを足して、zip を新しく作るときの名前
const DEFAULT_ZIP_NAME = "rendalize-materials.zip";

// アップロードした zip の md の名前を、URL の ?file= に入れる(zip の md が1つもなければ、何もしない)
const showMainMarkdownInUrl = (contents: ZipContents): void => {
  const main = pickMainMarkdown(contents.markdowns);
  if (main !== null) navigateToFile(main.split("/").pop() ?? main);
};

const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

// アップロードした zip を、読み込み、保存し、クリアできるようにする
export const ZipProvider = ({ children }: Props) => {
  const [snapshot, setSnapshot] = useState<Snapshot>({
    status: "loading",
    bundle: null,
    pending: null,
    message: null,
  });
  const [savedNames, setSavedNames] = useState<string[]>([]);
  const pendingRef = useRef<PendingData | null>(null);
  // 使っている zip の中身(コードを書き換えるときに使う)
  const contentsRef = useRef<ZipContents | null>(null);
  const fileNameRef = useRef<string | null>(null);
  const blobUrlsRef = useRef<string[]>([]);
  // 使っている zip のコードを動かしてよいか(コードを書き換えるときも、この確認を守る)
  const trustedRef = useRef(true);
  const savedNamesRef = useRef<string[]>([]);
  // 使い始める処理は、1つずつ順番にやる(変換を待つ間に、画像の URL を消し合わないように)
  const activationQueueRef = useRef<Promise<void>>(Promise.resolve());

  const revokeBlobUrls = useCallback(() => {
    blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    blobUrlsRef.current = [];
  }, []);

  const createUrl = useCallback(
    (bytes: Uint8Array, mimeType: string): string => {
      const url = URL.createObjectURL(
        new Blob([bytes as BlobPart], { type: mimeType }),
      );
      blobUrlsRef.current.push(url);
      return url;
    },
    [],
  );

  // zip の中身を、表示に使える形にして、使い始める
  const activate = useCallback(
    (
      fileName: string,
      contents: ZipContents,
      shouldRunCode: boolean,
    ): Promise<void> => {
      const run = activationQueueRef.current.then(async () => {
        revokeBlobUrls();
        trustedRef.current = shouldRunCode;
        contentsRef.current = contents;
        fileNameRef.current = fileName;
        const bundle = await buildZipBundle(fileName, contents, {
          createUrl,
          moduleHost: createModuleHost(),
          shouldRunCode,
        });
        setSnapshot({ status: "ready", bundle, pending: null, message: null });
      });

      activationQueueRef.current = run.catch(() => undefined);
      return run;
    },
    [createUrl, revokeBlobUrls],
  );

  const refreshSavedNames = useCallback(async () => {
    try {
      const names = await listZipNames();
      savedNamesRef.current = names;
      setSavedNames(names);
    } catch (error) {
      console.warn("保存した zip の一覧を読めませんでした", error);
    }
  }, []);

  // 起動したときに、保存した zip があれば、読み込む
  useEffect(() => {
    let isCancelled = false;

    void refreshSavedNames();

    loadZip()
      .then(async (stored) => {
        if (isCancelled) return;

        if (!stored) {
          setSnapshot({
            status: "idle",
            bundle: null,
            pending: null,
            message: null,
          });
          return;
        }

        await activate(
          stored.fileName,
          classifyZip(readZip(stored.bytes)),
          stored.isTrusted,
        );
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        setSnapshot({
          status: "idle",
          bundle: null,
          pending: null,
          message: toMessage(error),
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [activate, refreshSavedNames]);

  const upload = useCallback(
    async (file: File) => {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const contents = classifyZip(readZip(bytes));
        const codeFileNames = Object.keys(contents.codeFiles);

        // コードを含むときは、確認が済むまで動かさない
        if (codeFileNames.length > 0) {
          pendingRef.current = { fileName: file.name, bytes, contents };
          setSnapshot((current) => ({
            ...current,
            status: "awaiting-confirmation",
            pending: { fileName: file.name, codeFileNames },
            message: null,
          }));
          return;
        }

        await saveZip({ fileName: file.name, bytes, isTrusted: false });
        await activate(file.name, contents, true);
        void refreshSavedNames();
        showMainMarkdownInUrl(contents);
      } catch (error) {
        setSnapshot((current) => ({
          ...current,
          status: current.bundle ? "ready" : "idle",
          message: toMessage(error),
        }));
      }
    },
    [activate, refreshSavedNames],
  );

  const select = useCallback(
    async (fileName: string) => {
      try {
        const stored = await loadZip(fileName);
        if (!stored)
          throw new Error(`保存した zip「${fileName}」を読めませんでした`);

        const contents = classifyZip(readZip(stored.bytes));
        await activate(
          stored.fileName,
          contents,
          stored.isTrusted || Object.keys(contents.codeFiles).length === 0,
        );
        showMainMarkdownInUrl(contents);
      } catch (error) {
        setSnapshot((current) => ({ ...current, message: toMessage(error) }));
      }
    },
    [activate],
  );

  const confirmPending = useCallback(async () => {
    const pending = pendingRef.current;
    if (!pending) return;

    pendingRef.current = null;

    try {
      await saveZip({
        fileName: pending.fileName,
        bytes: pending.bytes,
        isTrusted: true,
      });
    } catch (error) {
      // 保存できなくても、今回は使える
      console.warn("zip を保存できませんでした", error);
    }

    await activate(pending.fileName, pending.contents, true);
    void refreshSavedNames();
    showMainMarkdownInUrl(pending.contents);
  }, [activate, refreshSavedNames]);

  const cancelPending = useCallback(() => {
    pendingRef.current = null;
    setSnapshot((current) => ({
      ...current,
      status: current.bundle ? "ready" : "idle",
      pending: null,
    }));
  }, []);

  const clear = useCallback(async () => {
    const clearedName = fileNameRef.current;
    // ダウンロードしていない編集も、一緒に消える(この zip の md の編集)
    if (clearedName !== null)
      clearEditsWithPrefix(markdownEditKey(`zip:${clearedName}:`));

    pendingRef.current = null;
    contentsRef.current = null;
    fileNameRef.current = null;
    revokeBlobUrls();

    try {
      if (clearedName !== null) await clearZip(clearedName);
    } catch (error) {
      console.warn("保存した zip を消せませんでした", error);
    }

    void refreshSavedNames();

    setSnapshot({ status: "idle", bundle: null, pending: null, message: null });
  }, [revokeBlobUrls, refreshSavedNames]);

  // 使っている zip のファイルを入れ替えて、部品を作り直し、zip も保存し直す
  const applyFiles = useCallback(
    async (files: ZipFiles) => {
      const fileName = fileNameRef.current;
      if (fileName === null) return;

      const updated = classifyZip(files);
      const isTrusted =
        trustedRef.current || Object.keys(updated.codeFiles).length === 0;

      await activate(fileName, updated, isTrusted);

      try {
        await saveZip({ fileName, bytes: zipSync(files), isTrusted });
      } catch (error) {
        console.warn("zip を保存できませんでした", error);
      }
    },
    [activate],
  );

  const writeFile = useCallback(
    async (path: string, text: string) => {
      const contents = contentsRef.current;
      if (!contents) return;

      await applyFiles({ ...contents.sourceFiles, [path]: strToU8(text) });
    },
    [applyFiles],
  );

  const deletePath = useCallback(
    async (path: string) => {
      const contents = contentsRef.current;
      const fileName = fileNameRef.current;
      if (!contents || fileName === null) return;

      // 消したファイルの編集(エディタの自動保存)も、一緒に消す
      clearEditsWithPrefix(markdownEditKey(`zip:${fileName}:${path}`));
      await applyFiles(deletePathFromFiles(contents.sourceFiles, path));
    },
    [applyFiles],
  );

  const renamePath = useCallback(
    async (from: string, to: string): Promise<boolean> => {
      const contents = contentsRef.current;
      const fileName = fileNameRef.current;
      if (!contents || fileName === null) return false;

      const renamed = renamePathInFiles(contents.sourceFiles, from, to);
      if (!renamed) return false;

      clearEditsWithPrefix(markdownEditKey(`zip:${fileName}:${from}`));
      await applyFiles(renamed);
      return true;
    },
    [applyFiles],
  );

  const createFolder = useCallback(
    async (path: string): Promise<boolean> => {
      const contents = contentsRef.current;
      if (!contents) return false;

      const next = addFolderMark(contents.sourceFiles, path);
      if (!next) return false;

      await applyFiles(next);
      return true;
    },
    [applyFiles],
  );

  // 新しい zip を作る(Settings/default.md と Markdowns/index.md を、最初から入れる)
  const createNew = useCallback(async (): Promise<string> => {
    const fileName = nextZipName(savedNamesRef.current);
    const files = buildNewZipFiles(
      SettingSourcesRegistry[DEFAULT_SETTING_NAME] ?? "",
    );

    try {
      await saveZip({ fileName, bytes: zipSync(files), isTrusted: false });
    } catch (error) {
      // 保存できなくても、今回は使える
      console.warn("zip を保存できませんでした", error);
    }

    await activate(fileName, classifyZip(files), true);
    void refreshSavedNames();
    navigateToFile(NEW_ZIP_MARKDOWN_PATH.split("/").pop() ?? NEW_ZIP_MARKDOWN_PATH);
    return fileName;
  }, [activate, refreshSavedNames]);

  // 保存してある zip を消す(使っている zip なら、クリアと同じ)
  const remove = useCallback(
    async (fileName: string) => {
      if (fileNameRef.current === fileName) {
        await clear();
        return;
      }

      clearEditsWithPrefix(markdownEditKey(`zip:${fileName}:`));

      try {
        await clearZip(fileName);
      } catch (error) {
        console.warn("保存した zip を消せませんでした", error);
      }

      void refreshSavedNames();
    },
    [clear, refreshSavedNames],
  );

  // コードを書き換えて、部品を作り直し、zip も保存し直す(確認が済んだ zip だけ)
  const updateCode = useCallback(
    async (path: string, text: string) => {
      const contents = contentsRef.current;
      const fileName = fileNameRef.current;
      if (!contents || fileName === null || !(path in contents.codeFiles))
        return;

      const updated: ZipContents = {
        ...contents,
        codeFiles: { ...contents.codeFiles, [path]: text },
        sourceFiles: { ...contents.sourceFiles, [path]: strToU8(text) },
      };

      await activate(fileName, updated, true);

      try {
        await saveZip({
          fileName,
          bytes: zipSync(updated.sourceFiles),
          isTrusted: true,
        });
      } catch (error) {
        console.warn("zip を保存できませんでした", error);
      }
    },
    [activate],
  );

  // 画像などを足して、zip を作り直し、保存し直す(zip がなければ、画像だけの zip を新しく作る)
  const addAsset = useCallback(
    async (path: string, bytes: Uint8Array) => {
      const contents = contentsRef.current ?? classifyZip({});
      const fileName = fileNameRef.current ?? DEFAULT_ZIP_NAME;

      const updated: ZipContents = {
        ...contents,
        assets: { ...contents.assets, [path]: bytes },
        sourceFiles: { ...contents.sourceFiles, [path]: bytes },
      };

      await activate(fileName, updated, true);

      try {
        await saveZip({
          fileName,
          bytes: zipSync(updated.sourceFiles),
          isTrusted: Object.keys(updated.codeFiles).length > 0,
        });
      } catch (error) {
        console.warn("zip を保存できませんでした", error);
      }
    },
    [activate],
  );

  const value = useMemo<ZipState>(
    () => ({
      ...snapshot,
      savedNames,
      select,
      upload,
      createNew,
      remove,
      confirmPending,
      cancelPending,
      clear,
      updateCode,
      writeFile,
      deletePath,
      renamePath,
      createFolder,
      addAsset,
    }),
    [
      snapshot,
      savedNames,
      select,
      upload,
      createNew,
      remove,
      confirmPending,
      cancelPending,
      clear,
      updateCode,
      writeFile,
      deletePath,
      renamePath,
      createFolder,
      addAsset,
    ],
  );

  return (
    <ZipContext.Provider value={value}>
      {snapshot.bundle && snapshot.bundle.css !== "" && (
        <style>{snapshot.bundle.css}</style>
      )}
      {children}
    </ZipContext.Provider>
  );
};
