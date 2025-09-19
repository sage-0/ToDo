import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { TodoEditMode } from "./components/TodoEditMode";
import { CreateToDo } from "./components/CreateToDo";
import { EditTask } from "./components/EditTask";
import { SignInPage } from "./components/SignInPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { todoApi, apiClient, authApi, type TodoResponse } from "./api";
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

// APIレスポンスをフロントエンド用Todoに変換する関数
export function convertApiResponseToTodo(apiTodo: TodoResponse): Todo {
  // todoTaskからtitleとdescriptionを抽出（" - "で分割）
  const parts = apiTodo.todoTask.split(' - ');
  const title = parts[0] || apiTodo.todoTask;
  const description = parts.length > 1 ? parts.slice(1).join(' - ') : '';

  return {
    id: apiTodo.todoID,
    title,
    description,
    priority: apiTodo.priority,
    status: apiTodo.isCompleted ? "完了" : "未完了",
    created_at: apiTodo.updatedAt, // 作成日時がないので更新日時を使用
    updated_at: apiTodo.updatedAt
  };
}

export function App() {
  const [token, setToken] = useState<string | null>(null);
  const [userID, setUserID] = useState<string | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // サインイン成功時にTodoを取得
  const loadTodos = async () => {
    if (token && userID) {
      setIsLoading(true);
      try {
        const fetchedTodos = await todoApi.getAllTodos();
        const convertedTodos = fetchedTodos.map(convertApiResponseToTodo);
        setTodos(convertedTodos);
        toast.success('Todoリストを読み込みました');
      } catch (error) {
        console.error('API接続エラー:', error);
        toast.error('API接続に失敗しました。');
        handleLogout();
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSignIn = async (authToken: string, authUserID: string) => {
    setToken(authToken);
    setUserID(authUserID);
    apiClient.setToken(authToken);
    apiClient.setUserID(authUserID);
    
    // サインイン成功後にTodoを読み込み
    setIsLoading(true);
    try {
      const fetchedTodos = await todoApi.getAllTodos();
      const convertedTodos = fetchedTodos.map(convertApiResponseToTodo);
      setTodos(convertedTodos);
      toast.success('サインインに成功しました');
    } catch (error) {
      console.error('Todo取得エラー:', error);
      toast.error('Todoの取得に失敗しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUserID(null);
    setTodos([]);
    apiClient.setToken(null);
    apiClient.setUserID(null);
  };

  // ローディング中の表示
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Todoを読み込み中...</div>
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
