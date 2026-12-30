import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('GPOWER dashboard render error:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{minHeight:'100vh',padding:'32px',background:'#211719',color:'#fff',fontFamily:'Arial,sans-serif'}}>
          <h1 style={{color:'#ff8fa1'}}>GPOWER could not start</h1>
          <p>The page loaded, but the dashboard encountered a startup error.</p>
          <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#120d0e',padding:'16px',borderRadius:'8px',color:'#ffd5dc'}}>{String(this.state.error?.stack || this.state.error)}</pre>
          <p>Please share this error text so it can be fixed.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (rootElement) {
  window.addEventListener('error', (event) => {
    console.error('GPOWER window error:', event.message, event.filename, event.lineno);
  });
  window.addEventListener('unhandledrejection', (event) => {
    console.error('GPOWER unhandled promise rejection:', event.reason);
  });
  createRoot(rootElement).render(
    <AppErrorBoundary><App /></AppErrorBoundary>
  );
}
