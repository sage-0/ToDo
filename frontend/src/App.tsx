import { useState } from "react";
import { LoginPage } from "./components/LoginPage";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { ErrorPage } from "./components/ErrorPage";
import "./index.css";

type AppState = 'login' | 'todo' | 'error';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('login');
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  const handleLogin = (authToken: string) => {
    setToken(authToken);
    setCurrentState('todo');
    setError("");
  };

  const handleLogout = () => {
    setToken(null);
    setCurrentState('login');
    setError("");
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setCurrentState('error');
  };

  const handleRetry = () => {
    setError("");
    setCurrentState('login');
  };

  const handleBack = () => {
    setError("");
    if (token) {
      setCurrentState('todo');
    } else {
      setCurrentState('login');
    }
  };

  switch (currentState) {
    case 'login':
      return <LoginPage onLogin={handleLogin} onError={handleError} />;
    case 'todo':
      return <TodoManagementPage onLogout={handleLogout} onError={handleError} />;
    case 'error':
      return <ErrorPage error={error} onRetry={handleRetry} onBack={handleBack} />;
    default:
      return <LoginPage onLogin={handleLogin} onError={handleError} />;
  }
}

export default App;
