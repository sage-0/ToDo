import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Todo {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface TodoManagementPageProps {
  onLogout: () => void;
  onError: (error: string) => void;
  onCreateToDo: () => void;
}

export function TodoManagementPage({ onLogout, onError, onCreateToDo }: TodoManagementPageProps) {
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

  useEffect(() => {
    // fetchTodos(); // バックエンドがないため無効化
  }, []);

  const fetchTodos = async () => {
    // バックエンドがないため、コメントアウト
    /*
    try {
      const response = await fetch("http://localhost:8080/todo");
      if (response.ok) {
        const data = await response.json();
        setTodos(Array.isArray(data) ? data : []);
      } else {
        console.error("ToDoの取得に失敗しました");
      }
    } catch (error) {
      console.error("ネットワークエラーが発生しました", error);
    }
    */
  };

  const handleDeleteTodo = async (id: number) => {
    if (!confirm("このToDoを削除しますか？")) return;

    // バックエンドがないため、ローカル状態を直接更新
    setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));

    // 本来のバックエンド処理（コメントアウト）
    /*
    try {
      const response = await fetch(`http://localhost:8080/todo/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchTodos();
      } else {
        console.error("ToDoの削除に失敗しました");
      }
    } catch (error) {
      console.error("ネットワークエラーが発生しました");
    }
    */
  };

  const handleToggleStatus = async (todo: Todo) => {
    // ステータスの切り替え: 未完了 ⇔ 完了
    const newStatus = todo.status === "完了" ? "未完了" : "完了";

    // バックエンドがないため、ローカル状態を直接更新
    setTodos(prevTodos => 
      prevTodos.map(t => 
        t.id === todo.id 
          ? { ...t, status: newStatus }
          : t
      )
    );

    // 本来のバックエンド処理（コメントアウト）
    /*
    try {
      const response = await fetch(`http://localhost:8080/todo/${todo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      if (response.ok) {
        await fetchTodos();
      } else {
        console.error("ステータスの更新に失敗しました");
      }
    } catch (error) {
      console.error("ネットワークエラーが発生しました", error);
    }
    */
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              編集
            </Button>
            <h1 className="text-3xl font-bold text-gray-800">ToDo管理画面</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              onClick={onCreateToDo}
              className="bg-blue-500 hover:bg-blue-600 rounded-full w-10 h-10 p-0 flex items-center justify-center"
              title="新規作成"
            >
              ➕
            </Button>
            <Button 
              onClick={onLogout}
              variant="outline"
            >
              ログアウト
            </Button>
          </div>
        </div>

        {/* ToDo一覧 */}
        <Card>
          <CardHeader>
            <CardTitle>ToDo一覧</CardTitle>
          </CardHeader>
          <CardContent>
            {todos.length === 0 ? (
              <p className="text-gray-500 text-center py-8">ToDoが登録されていません。</p>
            ) : (
              <div className="space-y-4">
                {todos.map((todo) => (
                  <div key={todo.id} className={`border rounded-lg p-4 shadow-sm ${
                    todo.status === '完了' ? 'bg-gray-100' : 'bg-white'
                  }`}>
                    <div className="flex items-start gap-4">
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
                        <h3 className={`font-semibold text-lg ${todo.status === '完了' ? 'line-through text-gray-500' : ''}`}>
                          {todo.title}
                        </h3>
                        <p className={`mt-1 ${todo.status === '完了' ? 'line-through text-gray-400' : 'text-gray-600'}`}>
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
                        </div>
                      </div>
                      
                      {/* アクションボタン */}
                      <div className="flex-shrink-0 space-x-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteTodo(todo.id)}
                        >
                          削除
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
