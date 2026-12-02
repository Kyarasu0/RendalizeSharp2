import { FileArchive, TriangleAlert } from "lucide-react";
import { useZip } from "../../../../Core/Contexts/ZipContext";
import { DraftControls } from "../../2-Molecules/11-DraftControls/DraftControls";
import { ConfirmButton } from "../../2-Molecules/10-ConfirmButton/ConfirmButton";
import { ZipMarkdownSelect } from "../../1-Atoms/17-ZipMarkdownSelect/ZipMarkdownSelect";
import { ZipSelect } from "../../1-Atoms/16-ZipSelect/ZipSelect";
import { ZipNewButton } from "../../1-Atoms/14-ZipNewButton/ZipNewButton";
import { ZipUploadButton } from "../../1-Atoms/13-ZipUploadButton/ZipUploadButton";
import { navigateToFile } from "../../../Functions/Interaction/useLocationSearch";
import { usePointerNear } from "../../../Functions/Interaction/usePointerNear";
import styles from "./ZipStatusBar.module.css";

// 帯から、このくらい近づいたら見せる
const NEAR_DISTANCE_PX = 120;

interface Props {
  // 確認と、読み込めなかった理由だけを出す(Web モードは、zip の操作をヘッダーに置くので、帯は出さない)
  isAlertsOnly?: boolean;
  // 新規作成したあとに呼ぶ(エディタを開く)
  onOpenEditor?: () => void;
  // いま開いている、作りかけの名前(なければ null)
  draftName?: string | null;
}

// 画面の左下に出る帯(スライドモード)。
//   zip を使っていないとき: zip をアップロードするボタン
//   コードを含む zip を選んだとき: 読み込んでよいかの確認
//   zip を使っているとき: 使っている zip の名前(紹介ページへ戻る、クリア)。カーソルが近づいたときだけ見える
export const ZipStatusBar = ({
  isAlertsOnly = false,
  onOpenEditor,
  draftName = null,
}: Props) => {
  const zip = useZip();
  const { bundle, clear } = zip;
  const { ref: barRef, isNear } = usePointerNear<HTMLDivElement>(NEAR_DISTANCE_PX);

  if (zip.status === "loading") return null;

  if (zip.status === "awaiting-confirmation" && zip.pending) {
    return (
      <div
        className={styles.statusBar}
        role="alertdialog"
        aria-label="コードを含む zip の確認"
        data-print="hide"
      >
        <TriangleAlert className={styles.warningIcon} aria-hidden="true" />
        <span className={styles.fileName}>
          「{zip.pending.fileName}
          」にはコードが含まれています。信頼できるときだけ読み込んでください
        </span>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={() => void zip.confirmPending()}
        >
          読み込む
        </button>
        <button
          type="button"
          className={styles.clearButton}
          onClick={zip.cancelPending}
        >
          やめる
        </button>
      </div>
    );
  }

  if (isAlertsOnly) {
    return zip.message ? (
      <div className={styles.bareBar} role="alert" data-print="hide">
        <span className={styles.errors}>{zip.message}</span>
      </div>
    ) : null;
  }

  if (!bundle) {
    return (
      <div className={styles.bareBar} data-print="hide">
        {draftName && <DraftControls draftName={draftName} />}
        <ZipSelect isLarge opensUpward />
        <ZipUploadButton isLarge />
        {onOpenEditor && <ZipNewButton isLarge onCreated={onOpenEditor} />}

        {zip.message && <span className={styles.errors}>{zip.message}</span>}
      </div>
    );
  }

  return (
    <div
      ref={barRef}
      className={isNear ? styles.statusBar : styles.hiddenStatusBar}
      role="status"
      data-print="hide"
    >
      <FileArchive className={styles.icon} aria-hidden="true" />
      {zip.savedNames.length > 1 ? (
        <ZipSelect opensUpward />
      ) : (
        <span className={styles.fileName}>{bundle.fileName}</span>
      )}

      <ZipMarkdownSelect opensUpward />

      {bundle.errors.length > 0 && (
        <span className={styles.errors} title={bundle.errors.join("\n")}>
          エラー {bundle.errors.length} 件
        </span>
      )}

      {bundle.mainMarkdown !== null && (
        <a
          className={styles.link}
          href={`${import.meta.env.BASE_URL}?file=${encodeURIComponent(bundle.mainMarkdown.split("/").pop() ?? bundle.mainMarkdown)}`}
        >
          zip のページ
        </a>
      )}
      <a className={styles.link} href={import.meta.env.BASE_URL}>
        紹介ページ
      </a>

      <ConfirmButton
        label="クリア"
        className={styles.clearButton}
        title="zip をクリアします"
        message={
          <>
            zip「{bundle.fileName}
            」をクリアします。エディタの「ダウンロード」で保存していない編集は、消えます。
          </>
        }
        confirmLabel="クリアする"
        onConfirm={() => {
          void clear();
          navigateToFile(null);
        }}
      />
      {draftName && <DraftControls draftName={draftName} />}
    </div>
  );
};
