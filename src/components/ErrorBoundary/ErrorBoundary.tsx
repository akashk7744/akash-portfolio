import { Component, type ReactNode } from 'react';
import './ErrorBoundary.css';

const RELOADED = 'akx-reloaded';
/** One automatic reload per this long, so a page that keeps failing cannot loop. */
const COOLDOWN_MS = 60_000;

/* A page's own files failing to arrive: a dropped connection, or a tab left
   open across a deploy that asks for files which are no longer there. A fresh
   copy of the site fixes both. */
const isLoadFailure = (e: unknown) =>
  /dynamically imported module|importing a module|module script|preload css|loading.*chunk/i.test(
    e instanceof Error ? e.message : String(e),
  );

function mayReload() {
  try {
    const last = Number(sessionStorage.getItem(RELOADED) ?? 0);
    if (Date.now() - last < COOLDOWN_MS) return false;
    sessionStorage.setItem(RELOADED, String(Date.now()));
    return true;
  } catch {
    return false; // nowhere to note the attempt, so ask instead of risking a loop
  }
}

interface Props {
  /** A change of page clears the error. */
  resetKey: string;
  children: ReactNode;
}

interface State {
  failed: boolean;
  reloading: boolean;
  resetKey: string;
}

/** Stands in for a page that could not be shown, where React would otherwise
    leave the screen blank. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, reloading: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey === state.resetKey) return null;
    return { failed: false, reloading: false, resetKey: props.resetKey };
  }

  componentDidCatch(error: unknown) {
    if (isLoadFailure(error) && navigator.onLine && mayReload()) {
      this.setState({ reloading: true });
      window.location.reload();
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.state.reloading) return null;
    return (
      <main id="main" tabIndex={-1} className="page-error">
        <h1 className="page-error__title">This page didn&apos;t load</h1>
        <p className="page-error__desc" role="alert">
          Check your connection, then try again.
        </p>
        <div className="page-error__actions">
          <button
            type="button"
            className="page-error__btn"
            onClick={() => window.location.reload()}
            data-cursor
          >
            Try again
          </button>
          {/* a full load on purpose: it fetches a fresh copy of the site */}
          <a className="page-error__link" href="/" data-cursor>
            Back to Home
          </a>
        </div>
      </main>
    );
  }
}
