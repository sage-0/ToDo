import { useState } from "react";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { CreateToDo } from "./components/CreateToDo";
import "./index.css";

// 全ての画面状態を定義（他ブランチとの統合に備える）
type AppState = 'signin' | 'todo' | 'create' | 'edit' | 'editTask';

// 共通のTodoインターフェース
export interface Todo {
  id: number;
  title: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  status: '未完了' | '完了';
  created_at: string;
  updated_at: string;
}

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('todo');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  
  // サンプルデータ（feat/todo-statusとの統合に備える）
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
      {/* 基本のToDo一覧画面 */}
      {currentState === 'todo' && (
        <TodoManagementPage
          onCreateToDo={handleCreateTodo}
          onEditMode={handleEditMode}
          todos={todos}
          setTodos={setTodos}
        />
      )}
      
      {/* feat/create-todoブランチとの統合に備える */}
      {currentState === 'create' && (
        <CreateToDo 
          onBack={handleBackToTodo}
        />
      )}
    </>
  );
}

export default App;
