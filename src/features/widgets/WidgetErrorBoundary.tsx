/**
 * WidgetErrorBoundary — contains a failed lazy-widget chunk load (e.g.
 * first visit offline) to this widget's card instead of unmounting the
 * whole app. React.lazy caches rejections, so retry = full reload.
 */
import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

export class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally quiet: the fallback UI below is the user-facing signal.
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="small" style={{ padding: 16 }} role="alert">
        <p style={{ margin: "0 0 8px" }}>
          This visual couldn’t load — you may be offline and it hasn’t been downloaded yet.
        </p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.location.reload()}>
          Reload app
        </button>
      </div>
    );
  }
}
