import { useState } from "react";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { TodoEditMode } from "./components/TodoEditMode";
import { CreateToDo } from "./components/CreateToDo";
import { EditTask } from "./components/EditTask";
import { SignInPage } from "./components/SignInPage";
import "./index.css";

// 型定義の統一
export interface Todo {
  id: number;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  status: "未完了" | "完了";
  created_at: string;
  updated_at: string;
}

type AppState = 'signin' | 'todo' | 'edit' | 'create' | 'editTask' | 'error';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('signin');
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string>("");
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

  const handleCreateMode = () => {
    setCurrentState('create');
  };

  const handleEditMode = () => {
    setCurrentState('edit');
  };

  const handleBackToTodo = () => {
    setCurrentState('todo');
  };

  const handleAddTodo = (newTodo: Omit<Todo, 'id' | 'created_at' | 'updated_at'>) => {
    const todo: Todo = {
      ...newTodo,
      id: Date.now(), // 簡単なID生成
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setTodos(prevTodos => [...prevTodos, todo]);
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
    setCurrentState('edit');
  };

  const handleBackFromEdit = () => {
    setEditingTodo(null);
    setCurrentState('edit');
  };

  switch (currentState) {
    case 'signin':
      return <SignInPage onSignIn={handleSignIn} onError={handleError} />;
    case 'todo':
      return (
        <TodoManagementPage
          todos={todos}
          onEditMode={handleEditMode}
          onCreateMode={handleCreateMode}
          setTodos={setTodos}
          onLogout={handleLogout}
          onError={handleError}
        />
      );
    case 'create':
      return (
        <CreateToDo
          onBack={handleBackToTodo}
          onAdd={handleAddTodo}
        />
      );
    case 'edit':
      return (
        <TodoEditMode
          todos={todos}
          onBack={handleBackToTodo}
          onDeleteTodo={handleDeleteTodo}
          onEditTodo={handleEditTodo}
        />
      );
    case 'editTask':
      return editingTodo ? (
        <EditTask
          todo={editingTodo}
          onBack={handleBackFromEdit}
          onSave={handleSaveTodo}
        />
      ) : null;
    default:
      return <SignInPage onSignIn={handleSignIn} onError={handleError} />;
  }
}

export default App;
