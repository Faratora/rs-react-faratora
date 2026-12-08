import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: (props: { error: Error; reset: () => void }) => ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught:', _error);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      const Fallback = this.props.fallback;
      if (Fallback) {
        return <Fallback error={this.state.error!} reset={this.reset} />;
      }
      return (
        <div role="alert" style={errorFallbackStyle}>
          <h2>Что-то пошло не так</h2>
          <p>{this.state.error?.message ?? 'Неизвестная ошибка'}</p>
          <button onClick={this.reset} style={retryButtonStyle}>
            Попробовать снова
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const errorFallbackStyle: React.CSSProperties = {
  padding: 16,
  border: '1px solid #dc2626',
  background: '#fee2e2',
  color: '#991b1b',
  borderRadius: 8,
  marginTop: 16,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
};

const retryButtonStyle: React.CSSProperties = {
  marginTop: 8,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
  paddingTop: 6,
  paddingBottom: 12,
  paddingLeft: 6,
  paddingRight: 12,
  background: '#dc2626',
  color: '#fff',
  border: 'none',
  borderRadius: 4,
  cursor: 'pointer',
};
