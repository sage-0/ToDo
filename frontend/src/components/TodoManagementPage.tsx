import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Todo } from "../App";

interface TodoManagementPageProps {
  todos: Todo[];
  onEditMode: () => void;
  onCreateMode: () => void;
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
  onLogout: () => void;
  onError: (errorMessage: string) => void;
}

export function TodoManagementPage({ todos, onEditMode, onCreateMode, setTodos, onLogout, onError }: TodoManagementPageProps) {
  const handleToggleStatus = async (todo: Todo) => {
    // ステータスの切り替え: 未完了 ⇔ 完了
    const newStatus = todo.status === "完了" ? "未完了" : "完了";

    // ローカル状態を直接更新
    setTodos(prevTodos => 
      prevTodos.map(t => 
        t.id === todo.id 
          ? { ...t, status: newStatus, updated_at: new Date().toISOString() }
          : t
      )
    );
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">ToDo一覧</h1>
          <div className="flex gap-2">
            <Button 
              onClick={onCreateMode}
              className="bg-blue-500 text-white hover:bg-blue-600"
            >
              新規作成
            </Button>
            <Button 
              onClick={onEditMode}
              className="bg-white border border-black text-black hover:bg-gray-100"
            >
              編集
            </Button>
            <Button 
              onClick={onLogout}
              className="bg-red-500 text-white hover:bg-red-600"
            >
              ログアウト
            </Button>
          </div>
        </div>

        {/* ToDo一覧 */}
        <div className="space-y-4">
          {todos.map((todo) => (
            <Card key={todo.id} className="shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className={`flex items-start gap-4 ${
                  todo.status === '完了' ? 'opacity-60' : ''
                }`}>
                  {/* チェックマーク */}
                  <button
                    onClick={() => handleToggleStatus(todo)}
                    className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 hover:scale-110 ${
                      todo.status === '完了' 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : 'border-gray-300 hover:border-green-400'
                    }`}
                    title={`現在: ${todo.status} - クリックでステータス変更`}
                  >
                    {todo.status === '完了' && (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>
                  
                  {/* タスク内容 */}
                  <div className="flex-1">
                    <h3 className={`font-semibold text-lg ${
                      todo.status === '完了' ? 'line-through text-gray-500' : ''
                    }`}>
                      {todo.title}
                    </h3>
                    <p className={`mt-1 ${
                      todo.status === '完了' ? 'line-through text-gray-400' : 'text-gray-600'
                    }`}>
                      {todo.description}
                    </p>
                    <div className="flex gap-4 mt-2 text-sm">
                      <span className={`px-2 py-1 rounded ${
                        todo.priority === 'High' ? 'bg-red-100 text-red-800' :
                        todo.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {todo.priority}
                      </span>
                      <span className="text-gray-500">
                        作成: {new Date(todo.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {todos.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">タスクがありません</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
