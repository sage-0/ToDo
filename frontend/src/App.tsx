import { useState } from "react";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { CreateToDo } from "./components/CreateToDo";
import { TodoEditMode } from "./components/TodoEditMode";
import { EditTask } from "./components/EditTask";
import "./index.css";

// 型定義の統一
interface Todo {
  id: number;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  status: "未完了" | "完了";
  created_at: string;
  updated_at: string;
}

type AppState = 'login' | 'todo' | 'error' | 'create' | 'edit' | 'editTask';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('todo');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [todos, setTodos] = useState<Todo[]>([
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

  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setCurrentState('editTask');
  };

  const handleSaveTodo = (updatedTodo: Todo) => {
    setTodos(prevTodos => 
      prevTodos.map(todo => 
        todo.id === updatedTodo.id ? updatedTodo : todo
      )
    );
    setEditingTodo(null);
  };

  const handleBackFromEdit = () => {
    setEditingTodo(null);
    setCurrentState('edit');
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
        />
      )}
      {currentState === 'edit' && (
        <TodoEditMode
          todos={todos}
          onBack={handleBackToTodo}
          onDeleteTodo={handleDeleteTodo}
          onEditTodo={handleEditTodo}
        />
      )}
      {currentState === 'editTask' && editingTodo && (
        <EditTask
          todo={editingTodo}
          onBack={handleBackFromEdit}
          onSave={handleSaveTodo}
        />
      )}
    </>
  );
}

export default App;
