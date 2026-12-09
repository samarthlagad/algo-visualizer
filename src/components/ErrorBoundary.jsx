import { Component } from 'react';

/** Keeps one broken page from blanking the whole app. */
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div role="alert" className="panel space-y-3 p-6">
        <h2 className="text-lg font-semibold text-swap">This page hit an error</h2>
        <p className="text-sm text-muted">
          The rest of the app still works. Pick another page from the menu, or try this one again.
        </p>
        <pre className="overflow-x-auto rounded-lg bg-sunken p-3 font-mono text-xs text-muted">
          {String(this.state.error?.message ?? this.state.error)}
        </pre>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => this.setState({ error: null })}
        >
          Try again
        </button>
      </div>
    );
  }
}
