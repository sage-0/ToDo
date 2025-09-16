import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { TodoEditMode } from "./components/TodoEditMode";
import { CreateToDo } from "./components/CreateToDo";
import { EditTask } from "./components/EditTask";
import { SignInPage } from "./components/SignInPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { todoApi, apiClient, authApi } from "./api";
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

export function App() {
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('token') // ローカルストレージからトークンを復元
  );
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // アプリ初期化時にトークン検証とTodo取得
  useEffect(() => {
    const initializeApp = async () => {
      if (token) {
        apiClient.setToken(token);
        try {
          // トークンが有効な場合、Todoを取得
          const fetchedTodos = await todoApi.getAllTodos();
          setTodos(fetchedTodos);
          toast.success('Todoリストを読み込みました');
        } catch (error) {
          console.error('API接続エラー:', error);
          toast.error('API接続に失敗しました。');
          // API接続エラーの場合、ログアウト処理
          handleLogout();
        }
      }
      setIsLoading(false);
    };

    initializeApp();
  }, [token]);

  const handleSignIn = (authToken: string) => {
    setToken(authToken);
    localStorage.setItem('token', authToken);
    apiClient.setToken(authToken);
  };

  const handleLogout = () => {
    setToken(null);
    setTodos([]);
    localStorage.removeItem('token');
    apiClient.setToken(null);
  };

  // ローディング中の表示
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">読み込み中...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/signin" 
          element={<SignInPage onSignIn={handleSignIn} />} 
        />
        <Route 
          path="/todos" 
          element={
            <ProtectedRoute token={token}>
              <TodoManagementPage 
                todos={todos} 
                setTodos={setTodos} 
                onLogout={handleLogout} 
              />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/todos/create" 
          element={
            <ProtectedRoute token={token}>
              <CreateToDo 
                todos={todos} 
                setTodos={setTodos} 
              />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/todos/edit" 
          element={
            <ProtectedRoute token={token}>
              <TodoEditMode 
                todos={todos} 
                setTodos={setTodos} 
              />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/todos/edit/:id" 
          element={
            <ProtectedRoute token={token}>
              <EditTask 
                todos={todos} 
                setTodos={setTodos} 
              />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/" 
          element={<Navigate to={token ? "/todos" : "/signin"} replace />} 
        />
      </Routes>
      <Toaster />
    </Router>
  );
}

export default App;
