import type { CSSProperties } from "react";
import type { ContentComponentProps } from "../../../../Core/ComponentTypes";
import { useJsonInput } from "../../../Functions/Interaction/useJsonInput";
import { useTextStyle } from "../../../Functions/Palette/useTextStyle";
import { resolveCssColor } from "../../../Functions/Palette/resolveCssColor";
import styles from "./Timeline.module.css";

const DEFAULT_ROWS = 5;

interface TimelineEvent {
  year: string;
  label: string;
  color?: string;
}

const isEvent = (value: unknown): value is TimelineEvent =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as TimelineEvent).year === "string" &&
  typeof (value as TimelineEvent).label === "string";

// \Timeline(json=events.json, rows=5, end=Coming soon...) か、wrap(time| と |)で書く、年表。
// JSON は [{year, label, color}, ...]。end を書くと、最後に「続く」の行が付く。color、font、fontSize、align も受け取る
export const Timeline = ({ props, text }: ContentComponentProps) => {
  const { data, isDone, error } = useJsonInput(props.json, text);
  const textStyle = useTextStyle(props);

  if (!isDone) return <p className={styles.message}>読み込み中...</p>;
  if (error !== null || !Array.isArray(data)) {
    return <p className={styles.message}>年表を読めませんでした{error ? `(${error})` : ""}</p>;
  }

  const rows = Number(props.rows) > 0 ? Number(props.rows) : DEFAULT_ROWS;

  return (
    <ol className={styles.timeline} style={{ ...textStyle, "--rows": rows } as CSSProperties}>
      {data.filter(isEvent).map((event, index) => (
        <li
          key={index}
          className={styles.event}
          style={{ "--event-color": resolveCssColor(event.color) } as CSSProperties}
        >
          <span className={styles.circle} />
          <span className={styles.year}>{event.year}</span>
          <span className={styles.label}>{event.label}</span>
        </li>
      ))}

      {props.end && (
        <li className={styles.event} style={{ "--event-color": "var(--color-primary)" } as CSSProperties}>
          <span className={styles.circle} />
          <span className={styles.year} />
          <span className={styles.endLabel}>{props.end}</span>
        </li>
      )}
    </ol>
  );
};
