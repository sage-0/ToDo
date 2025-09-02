import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { TodoManagementPage } from "./components/TodoManagementPage";
import { TodoEditMode } from "./components/TodoEditMode";
import { CreateToDo } from "./components/CreateToDo";
import { EditTask } from "./components/EditTask";
import { SignInPage } from "./components/SignInPage";
import { ProtectedRoute } from "./components/ProtectedRoute";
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
  const [token, setToken] = useState<string | null>(null);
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
  };

  const handleLogout = () => {
    setToken(null);
  };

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
