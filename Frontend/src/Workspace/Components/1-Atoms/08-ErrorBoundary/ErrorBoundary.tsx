import { Component } from "react";
import type { ReactNode } from "react";
import styles from "./ErrorBoundary.module.css";

interface Props {
  // エラーを出したコンポーネントの名前
  name: string;
  children: ReactNode;
}

interface State {
  message: string | null;
}

// コンポーネントが1つ壊れても、ページ全体は落とさずに、その場所にエラーを出す
export class ErrorBoundary extends Component<Props, State> {
  state: State = { message: null };

  static getDerivedStateFromError(error: unknown): State {
    return { message: error instanceof Error ? error.message : String(error) };
  }

  componentDidCatch(error: unknown) {
    console.error(`コンポーネント「${this.props.name}」でエラーが起きました`, error);
  }

  render() {
    if (this.state.message === null) return this.props.children;

    return (
      <span className={styles.error} role="alert">
        [エラー: {this.props.name}: {this.state.message}]
      </span>
    );
  }
}
