import type { TransitionProps } from "../../../../Core/ComponentTypes";
import styles from "./Fade.module.css";

// ページが変わるたびに、ふわっと表示する(trigger を key にして、描き直す)
export const Fade = ({ trigger, children }: TransitionProps) => (
  <div key={trigger} className={styles.fade}>
    {children}
  </div>
);
