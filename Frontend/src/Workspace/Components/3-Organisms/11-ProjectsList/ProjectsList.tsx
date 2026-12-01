import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { useJson } from "../../../Functions/Interaction/useJson";
import { resolveCssColor } from "../../../Functions/Palette/resolveCssColor";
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
  color?: string;
}

const isProject = (value: unknown): value is Project =>
  typeof value === "object" && value !== null && typeof (value as Project).name === "string";

// \ProjectsList(json=projects.json, columns=2) のように書く、作品の一覧。
// JSON は [{name, summary, role, startDate, memberCount, icon, color}, ...]。
// icon は、zip の画像か、公開している画像。color は、パレットの名前か #色(左の帯の色)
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

        return (
          <li
            key={index}
            className={styles.project}
            style={{ "--project-color": resolveCssColor(project.color) } as CSSProperties}
          >
            <span className={styles.bar} />

            <div className={styles.titleRow}>
              <span className={styles.iconFrame}>
                {iconUrl && <img className={styles.icon} src={iconUrl} alt="" />}
              </span>
              <strong className={styles.name}>{project.name}</strong>
              {project.startDate && <span className={styles.date}>{project.startDate}</span>}
            </div>

            {project.summary && <p className={styles.summary}>{project.summary}</p>}

            <div className={styles.footer}>
              {project.memberCount !== undefined && (
                <span>
                  {project.memberCount} member{project.memberCount > 1 ? "s" : ""}
                </span>
              )}
              {project.role && <span className={styles.role}>Role: {project.role}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
};
