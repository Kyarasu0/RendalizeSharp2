import { useState } from "react";
import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useOptionalZip } from "../../../../Core/Contexts/ZipContext";
import { useJsonInput } from "../../../Functions/Interaction/useJsonInput";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import { resolveCssColor } from "../../../Functions/Palette/resolveCssColor";
import { resolveAssetSrc } from "../../../Functions/Zip/assets";
import { ProjectModal } from "../../2-Molecules/12-ProjectModal/ProjectModal";
import styles from "./ProjectsList.module.css";

const DEFAULT_COLUMNS = 2;

interface Project {
  name: string;
  summary?: string;
  role?: string;
  startDate?: string;
  memberCount?: number;
  members?: string[];
  icon?: string;
  color?: string;
}

const isProject = (value: unknown): value is Project =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Project).name === "string";

// \ProjectsList(json=projects.json, columns=2) か、wrap([ と ])で書く、作品の一覧(color、font、fontSize、align も受け取る)(summary=hidden で、一覧から概要を隠す。モーダルには出る)。
// JSON は [{name, summary, role, startDate, memberCount, icon, color}, ...]。
// icon は、zip の画像か、公開している画像。color は、パレットの名前か #色(左の帯の色)
export const ProjectsList = ({ props, text }: ContentComponentProps) => {
  // 押して、くわしく見ている作品(なければ null)
  const [openedIndex, setOpenedIndex] = useState<number | null>(null);
  const { data, isDone, error } = useJsonInput(props.json, text);
  const textStyle = useTextStyle(props);
  const assetUrls = useOptionalZip()?.bundle?.assetUrls;

  if (!isDone) return <p className={styles.message}>読み込み中...</p>;
  if (error !== null || !Array.isArray(data)) {
    return (
      <p className={styles.message}>
        一覧を読めませんでした{error ? `(${error})` : ""}
      </p>
    );
  }

  const columns =
    Number(props.columns) > 0 ? Number(props.columns) : DEFAULT_COLUMNS;

  const projects = data.filter(isProject);
  const opened = openedIndex !== null ? projects[openedIndex] : undefined;

  return (
    <>
      <ul
        className={styles.list}
        style={{ ...textStyle, "--columns": columns } as CSSProperties}
      >
        {projects.map((project, index) => {
          const iconUrl = resolveAssetSrc(
            project.icon,
            assetUrls,
            import.meta.env.BASE_URL,
          );

          return (
            <li
              key={index}
              className={styles.project}
              role="button"
              tabIndex={0}
              onClick={() => setOpenedIndex(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setOpenedIndex(index);
                }
              }}
              style={
                {
                  "--project-color": resolveCssColor(project.color),
                } as CSSProperties
              }
            >
              <span className={styles.bar} />

              <div className={styles.titleRow}>
                <span className={styles.iconFrame}>
                  {iconUrl && (
                    <img className={styles.icon} src={iconUrl} alt="" />
                  )}
                </span>
                <strong className={styles.name}>{project.name}</strong>
                {project.startDate && (
                  <span className={styles.date}>{project.startDate}</span>
                )}
              </div>

              {project.summary && props.summary !== "hidden" && (
                <p className={styles.summary}>{project.summary}</p>
              )}

              <div className={styles.footer}>
                {project.memberCount !== undefined && (
                  <span className={styles.members}>
                    {project.memberCount} member
                    {project.memberCount > 1 ? "s" : ""}
                  </span>
                )}
                {project.role && (
                  <span className={styles.role} title={project.role}>
                    Role: {project.role}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {opened && (
        <ProjectModal
          name={opened.name}
          summary={opened.summary}
          role={opened.role}
          startDate={opened.startDate}
          members={opened.members}
          memberCount={opened.memberCount}
          iconUrl={resolveAssetSrc(
            opened.icon,
            assetUrls,
            import.meta.env.BASE_URL,
          )}
          color={resolveCssColor(opened.color)}
          onClose={() => setOpenedIndex(null)}
        />
      )}
    </>
  );
};
