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

interface TodoFormPageProps {
  todoId?: number;
  onBack: () => void;
  onError: (error: string) => void;
}

interface CreateToDoProps {
  onBack?: () => void;
  onError?: (error: string) => void;
}

export function TodoFormPage({ todoId, onBack, onError }: TodoFormPageProps) {
  const [todo, setTodo] = useState({
    title: "",
    description: "",
    priority: "Medium",
  });
  const [loading, setLoading] = useState(false);
  const isEdit = todoId !== undefined;

  useEffect(() => {
    if (isEdit) {
      fetchTodo();
    }
  }, [todoId]);

  const fetchTodo = async () => {
    try {
      const response = await fetch(`http://localhost:8080/todo/${todoId}`);
      if (response.ok) {
        const data = await response.json();
        setTodo({
          title: data.title,
          description: data.description,
          priority: data.priority,
        });
      } else {
        onError("ToDoの取得に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = isEdit 
        ? `http://localhost:8080/todo/${todoId}`
        : "http://localhost:8080/todo";
      
      const method = isEdit ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(todo),
      });

      if (response.ok) {
        onBack();
      } else {
        onError(isEdit ? "ToDoの更新に失敗しました" : "ToDoの作成に失敗しました");
      }
    } catch (error) {
      onError("ネットワークエラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            {isEdit ? "ToDo編集" : "ToDo新規作成"}
          </h1>
          <Button onClick={onBack} variant="outline">
            一覧に戻る
          </Button>
        </div>

        {/* フォーム */}
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? "ToDoを編集" : "新しいToDoを作成"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">タイトル</Label>
                <Input
                  id="title"
                  value={todo.title}
                  onChange={(e) => setTodo({ ...todo, title: e.target.value })}
                  placeholder="ToDoのタイトルを入力"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">詳細</Label>
                <Input
                  id="description"
                  value={todo.description}
                  onChange={(e) => setTodo({ ...todo, description: e.target.value })}
                  placeholder="ToDoの詳細を入力"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="priority">優先度</Label>
                <Select
                  value={todo.priority}
                  onValueChange={(value) => setTodo({ ...todo, priority: value })}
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
              
              <div className="flex gap-2">
                <Button 
                  type="submit" 
                  className="bg-green-500 hover:bg-green-600"
                  disabled={loading}
                >
                  {loading ? "処理中..." : (isEdit ? "更新" : "作成")}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onBack}
                >
                  キャンセル
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function CreateToDo({ onBack, onError }: CreateToDoProps = {}) {
  const defaultOnBack = () => {
    console.log("戻るボタンが押されました");
  };
  
  const defaultOnError = (error: string) => {
    console.error("エラー:", error);
    alert(error);
  };

  return (
    <TodoFormPage 
      onBack={onBack || defaultOnBack}
      onError={onError || defaultOnError}
    />
  );
}