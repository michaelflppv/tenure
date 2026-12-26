/**
 * @fileoverview Top-level React error boundary that contains render-time exceptions thrown
 * anywhere in the routed application.
 */

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  /** Flips the boundary into its fallback state when a child render throws. */
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  /** Surfaces the captured error for diagnostics without crashing the app. */
  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Uncaught render error:', error, info.componentStack);
  }

  /** Clears the error state and returns the user to the landing route. */
  private handleReset = (): void => {
    window.location.assign('/');
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="bg-canvas flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#111111]">
            Something went wrong
          </h1>
          <p className="max-w-md text-sm text-[rgba(17,17,17,0.6)]">
            An unexpected error interrupted this page. You can return to the home page and try
            again.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="rounded-sm bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Return home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
