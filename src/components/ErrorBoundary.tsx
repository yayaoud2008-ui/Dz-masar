import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorFallbackView } from './BrandedStates.tsx';

interface ErrorBoundaryProps {
  children: ReactNode;
  onGoHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Report sanitized diagnostic to server-side log (never expose stack trace to visitors)
    try {
      void fetch('/api/client-error', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'MasarClient',
        },
        body: JSON.stringify({
          message: error.message?.slice(0, 350) || 'Unhandled React Error',
          stack: info.componentStack?.slice(0, 1200),
          route: window.location.pathname,
        }),
      });
    } catch {
      // Ignore logging transport failure
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <ErrorFallbackView
          title="حدث خطأ غير متوقع"
          description="واجهنا تعثراً لحظياً في عرض هذه الصفحة. يمكنك المحاولة مجدداً أو العودة إلى البداية."
          onRetry={this.handleRetry}
          onGoHome={this.props.onGoHome}
        />
      );
    }
    return this.props.children;
  }
}
