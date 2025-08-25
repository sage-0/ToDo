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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">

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
                  <div key={todo.id} className="border rounded-lg p-4 bg-white shadow-sm">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{todo.title}</h3>
                        <p className="text-gray-600 mt-1">{todo.description}</p>
                        <div className="flex gap-4 mt-2 text-sm">
                          <span className={`px-2 py-1 rounded ${
                            todo.priority === 'High' ? 'bg-red-100 text-red-800' :
                            todo.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {todo.priority}
                          </span>
                          <span className={`px-2 py-1 rounded ${
                            todo.status === '完了' ? 'bg-blue-100 text-blue-800' :
                            todo.status === '進行中' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {todo.status}
                          </span>
                        </div>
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
