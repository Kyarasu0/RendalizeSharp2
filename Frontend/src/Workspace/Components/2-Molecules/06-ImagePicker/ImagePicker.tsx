import { ImagePlus } from "lucide-react";
import type { ChangeEvent } from "react";
import styles from "./ImagePicker.module.css";

export interface PickerImage {
  // md や Setting に書く path
  path: string;
  // 見せるための URL
  url: string;
}

interface Props {
  // zip の中の画像
  zipImages: PickerImage[];
  // 最初から入っている画像
  builtInImages: PickerImage[];
  onSelect: (path: string) => void;
  // 画像のファイルを選んで、zip に足す
  onAddFile: (file: File) => void;
}

const renderGroup = (title: string, images: PickerImage[], emptyText: string, onSelect: (path: string) => void) => (
  <section className={styles.group}>
    <h3 className={styles.groupTitle}>{title}</h3>

    {images.length === 0 ? (
      <p className={styles.empty}>{emptyText}</p>
    ) : (
      <ul className={styles.grid}>
        {images.map((image) => (
          <li key={image.path}>
            <button type="button" className={styles.item} onClick={() => onSelect(image.path)}>
              <img className={styles.thumbnail} src={image.url} alt="" />
              <span className={styles.name}>{image.path}</span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </section>
);

// 使える画像の一覧。押した画像の path を、エディタのカーソルに入れる
export const ImagePicker = ({ zipImages, builtInImages, onSelect, onAddFile }: Props) => {
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onAddFile(file);
    event.target.value = "";
  };

  return (
    <div className={styles.picker} role="dialog" aria-label="画像を選ぶ">
      <p className={styles.hint}>押すと、カーソルの位置に入ります。画像は、エディタに貼り付けても、zip に追加されます。</p>

      {renderGroup("zip の画像", zipImages, "まだありません", onSelect)}
      {renderGroup("最初からある画像", builtInImages, "ありません", onSelect)}

      <label className={styles.addButton}>
        <ImagePlus aria-hidden="true" />
        画像のファイルを追加
        <input className={styles.fileInput} type="file" accept="image/*" onChange={handleFileChange} />
      </label>
    </div>
  );
};
