// src/App.jsx
import { Toaster } from 'react-hot-toast';
import AppRouter from './routes/AppRouter';
import ErrorBoundary from './components/ui/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <Toaster position="top-right" />
      <AppRouter />
    </ErrorBoundary>
  );
}

export default App;