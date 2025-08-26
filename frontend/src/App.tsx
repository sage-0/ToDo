import { useState } from "react";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { CreateToDo } from "./components/CreateToDo";
import "./index.css";

type AppState = 'todo' | 'create';

export function App() {
  const [currentState, setCurrentState] = useState<AppState>('todo');

  const handleCreateTodo = () => {
    // 新規作成処理
    setCurrentState('create');
  };

  const handleBackToTodoList = () => {
    // ToDo一覧画面に戻る
    setCurrentState('todo');
  };

  // 現在の状態に基づいて表示するコンポーネントを決定
  switch (currentState) {
    case 'create':
      return <CreateToDo onBack={handleBackToTodoList} />;
    case 'todo':
    default:
      return <TodoManagementPage 
        onCreateToDo={handleCreateTodo}
      />;
  }
}
export default App;
