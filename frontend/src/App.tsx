import { useState } from "react";
// import { LoginPage } from "./components/LoginPage";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { CreateToDo } from "./components/CreateToDo";
import "./index.css";

type AppState = 'login' | 'todo' | 'error' | 'create';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('todo');

  const handleCreateTodo = () => {
    // 新規作成処理
    setCurrentState('create');
  };

  const handleBackToTodo = () => {
    setCurrentState('todo');
  };

  const handleError = (error: string) => {
    console.error("エラー:", error);
    alert(error);
    setCurrentState('todo'); // エラー後は一覧画面に戻る
  };

  return (
    <>
      {currentState === 'todo' && (
        <TodoManagementPage
          onLogout={() => setCurrentState('login')}
          onError={() => setCurrentState('error')}
          onCreateToDo={handleCreateTodo}
        />
      )}
      {currentState === 'create' && (
        <CreateToDo 
          onBack={handleBackToTodo}
          onError={handleError}
        />
      )}
      {/* You can add other page renders here based on currentState */}
    </>
  );
}

export default App;
