import { useState } from "react";
import { SignInPage } from "./components/LoginPage";
import { TodoManagementPage } from "./components/TodoManagementPage";
import "./index.css";

type AppState = 'signin' | 'todo' | 'error';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('signin');
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  const handleSignIn = (authToken: string) => {
    setToken(authToken);
    setCurrentState('todo');
    setError("");
  };

  const handleLogout = () => {
    setToken(null);
    setCurrentState('signin');
    setError("");
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setCurrentState('error');
  };

  const handleRetry = () => {
    setError("");
    setCurrentState('signin');
  };

  const handleBack = () => {
    setError("");
    if (token) {
      setCurrentState('todo');
    } else {
      setCurrentState('signin');
    }
  };

  switch (currentState) {
    case 'signin':
      return <SignInPage onSignIn={handleSignIn} onError={handleError} />;
    case 'todo':
      return <TodoManagementPage onLogout={handleLogout} onError={handleError} />;
    default:
      return <SignInPage onSignIn={handleSignIn} onError={handleError} />;
  }
}

export default App;
