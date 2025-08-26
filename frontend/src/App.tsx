import { useState } from "react";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { CreateToDo } from "./components/CreateToDo";
import { EditToDo } from "./components/EditToDo";
import "./index.css";

type AppState = 'login' | 'todo' | 'error' | 'create' | 'edit';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('todo');
  const [todos, setTodos] = useState([
    {
      id: 1,
      title: "サンプルタスク1",
      description: "これは未完了のサンプルタスクです",
      priority: "High",
      status: "未完了",
      created_at: "2025-08-26T10:00:00Z",
      updated_at: "2025-08-26T10:00:00Z"
    },
    {
      id: 2,
      title: "サンプルタスク2", 
      description: "これは完了済みのサンプルタスクです",
      priority: "Medium",
      status: "完了",
      created_at: "2025-08-26T09:00:00Z",
      updated_at: "2025-08-26T11:00:00Z"
    },
    {
      id: 3,
      title: "サンプルタスク3",
      description: "これも未完了のサンプルタスクです",
      priority: "Low", 
      status: "未完了",
      created_at: "2025-08-26T08:00:00Z",
      updated_at: "2025-08-26T08:00:00Z"
    }
  ]);

  const handleCreateTodo = () => {
    setCurrentState('create');
  };

  const handleEditMode = () => {
    setCurrentState('edit');
  };

  const handleBackToTodo = () => {
    setCurrentState('todo');
  };

  const handleError = (error: string) => {
    console.error("エラー:", error);
    alert(error);
    setCurrentState('todo');
  };

  const handleDeleteTodo = (id: number) => {
    setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
  };

  const handleEditTodo = (todo: any) => {
    // TODO: 編集画面への遷移実装
    console.log("編集:", todo);
  };

  return (
    <>
      {currentState === 'todo' && (
        <TodoManagementPage
          onLogout={() => setCurrentState('login')}
          onError={handleError}
          onCreateToDo={handleCreateTodo}
          onEditMode={handleEditMode}
          todos={todos}
          setTodos={setTodos}
        />
      )}
      {currentState === 'create' && (
        <CreateToDo 
          onBack={handleBackToTodo}
          onError={handleError}
        />
      )}
      {currentState === 'edit' && (
        <EditToDo
          todos={todos}
          onBack={handleBackToTodo}
          onDeleteTodo={handleDeleteTodo}
          onEditTodo={handleEditTodo}
        />
      )}
    </>
  );
}

export default App;
