import React from 'react';
import { logError } from '../../util/errorUtil';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logError('ErrorBoundary', error);
    console.error('[ErrorBoundary] component stack', info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="container text-center py-5">
        <i className="bi bi-exclamation-octagon fs-1 text-danger d-block mb-3"></i>
        <h4 className="fw-bold">Something went wrong</h4>
        <p className="text-muted">An unexpected error occurred while rendering this page.</p>
        <button className="btn btn-primary mt-2" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
