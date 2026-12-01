
import { Component } from 'react'
import { Link } from 'react-router'
import './ErrorBoundary.css'

class ErrorBoundary extends Component {
  state = {
    hasError: false,
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="error-boundary">
          <h2>Unable to display this page</h2>

          <p role="alert">
            An unexpected error occurred while loading
            this section of Seismic.
          </p>

          <p>
            Try reloading the application or returning
            to the Dashboard.
          </p>

          <div className="error-boundary-actions">
            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload application
            </button>

            <Link to="/">
              Return to Dashboard →
            </Link>
          </div>
        </section>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
