import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
}

export function TodoManagementPage({ onLogout, onError }: TodoManagementPageProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [newTodo, setNewTodo] = useState({
    title: "",
    description: "",
    priority: "Medium",
  });

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/todos");
      if (response.ok) {
        const data = await response.json();
        setTodos(data || []);
      } else {
        onError("ToDoの取得に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:8080/api/todos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newTodo),
      });

      if (response.ok) {
        await fetchTodos();
        setNewTodo({ title: "", description: "", priority: "Medium" });
        setShowAddForm(false);
      } else {
        onError("ToDoの作成に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    }
  };

  const handleUpdateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTodo) return;

    try {
      const response = await fetch(`http://localhost:8080/api/todos/${editingTodo.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editingTodo),
      });

      if (response.ok) {
        await fetchTodos();
        setEditingTodo(null);
      } else {
        onError("ToDoの更新に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    }
  };

  const handleDeleteTodo = async (id: number) => {
    if (!confirm("このToDoを削除しますか？")) return;

    try {
      const response = await fetch(`http://localhost:8080/api/todos/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchTodos();
      } else {
        onError("ToDoの削除に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    }
  };

  const handleToggleStatus = async (todo: Todo) => {
    // ステータスの切り替え: 未完了 ⇔ 完了
    const newStatus = todo.status === "完了" ? "未完了" : "完了";

    try {
      const response = await fetch(`http://localhost:8080/api/todos/${todo.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...todo,
          status: newStatus,
        }),
      });

      if (response.ok) {
        await fetchTodos();
      } else {
        onError("ステータスの更新に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    }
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
              onClick={() => setShowAddForm(!showAddForm)}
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

        {/* 新規作成フォーム */}
        {showAddForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>ToDo新規作成</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateTodo} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">タイトル</Label>
                    <Input
                      id="title"
                      value={newTodo.title}
                      onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
                      placeholder="ToDoのタイトルを入力"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority">優先度</Label>
                    <Select
                      value={newTodo.priority}
                      onValueChange={(value) => setNewTodo({ ...newTodo, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">詳細</Label>
                  <Input
                    id="description"
                    value={newTodo.description}
                    onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
                    placeholder="ToDoの詳細を入力"
                  />
                </div>
                <Button type="submit" className="bg-green-500 hover:bg-green-600">
                  作成
                </Button>
              </form>
            </CardContent>
          </Card>
        )}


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
                          onClick={() => setEditingTodo(todo)}
                          className="bg-blue-500 hover:bg-blue-600"
                        >
                          編集
                        </Button>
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
