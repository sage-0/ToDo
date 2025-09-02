import { useState } from "react";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { TodoEditMode } from "./components/TodoEditMode";
import { CreateToDo } from "./components/CreateToDo";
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

type AppState = 'todo' | 'edit' | 'create';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('todo');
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

  const handleEditMode = () => {
    setCurrentState('edit');
  };

  const handleCreateMode = () => {
    setCurrentState('create');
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

  // 編集表示のみなので、実際の編集処理は行わない
  const handleEditTodo = (todo: Todo) => {
    alert(`編集画面表示: ${todo.title} の編集画面を表示します（表示のみ）`);
  };

  return (
    <>
      {currentState === 'todo' && (
        <TodoManagementPage
          todos={todos}
          onEditMode={handleEditMode}
          onCreateMode={handleCreateMode}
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
      {currentState === 'create' && (
        <CreateToDo
          onBack={handleBackToTodo}
          onAdd={handleAddTodo}
        />
      )}
    </>
  );
}

export default App;
