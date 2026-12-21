import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected interruption occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('CalmaMind boundary caught error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--surface-canvas)] text-[var(--text-primary)]">
          <div className="max-w-md w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-8 text-center">
            <h1 className="font-display text-2xl font-medium mb-3">
              Take a quiet breath
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mb-6 leading-relaxed">
              CalmaMind encountered a temporary hiccup while rendering this view. Your saved entries remain safe in this browser.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] transition-colors cursor-pointer"
            >
              Restore Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
