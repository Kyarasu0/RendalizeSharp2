import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { useJson } from "../../../Functions/Interaction/useJson";
import { resolveAssetSrc } from "../../../Functions/Zip/assets";
import styles from "./ProjectsList.module.css";

const DEFAULT_COLUMNS = 2;

interface Project {
  name: string;
  summary?: string;
  role?: string;
  startDate?: string;
  memberCount?: number;
  icon?: string;
}

const isProject = (value: unknown): value is Project =>
  typeof value === "object" && value !== null && typeof (value as Project).name === "string";

// \ProjectsList(json=projects.json, columns=2) のように書く、作品の一覧。
// JSON は [{name, summary, role, startDate, memberCount, icon}, ...]。icon は、zip の画像か、公開している画像
export const ProjectsList = ({ props }: ContentComponentProps) => {
  const { data, isDone, error } = useJson(props.json);
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;

  if (!isDone) return <p className={styles.message}>読み込み中...</p>;
  if (error !== null || !Array.isArray(data)) {
    return <p className={styles.message}>一覧を読めませんでした{error ? `(${error})` : ""}</p>;
  }

  const columns = Number(props.columns) > 0 ? Number(props.columns) : DEFAULT_COLUMNS;

  return (
    <ul className={styles.list} style={{ "--columns": columns } as CSSProperties}>
      {data.filter(isProject).map((project, index) => {
        const iconUrl = resolveAssetSrc(project.icon, assetUrls, import.meta.env.BASE_URL);
        const meta = [
          project.startDate,
          project.memberCount !== undefined ? `${project.memberCount}人` : undefined,
          project.role,
        ].filter((item) => item !== undefined && item !== "");

        return (
          <li key={index} className={styles.project}>
            {iconUrl && <img className={styles.icon} src={iconUrl} alt="" />}
            <div className={styles.text}>
              <strong className={styles.name}>{project.name}</strong>
              {project.summary && <span className={styles.summary}>{project.summary}</span>}
              {meta.length > 0 && <span className={styles.meta}>{meta.join(" ・ ")}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
