import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Todo } from "../App";

interface EditTaskProps {
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
}

export function EditTask({ todos, setTodos }: EditTaskProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [todo, setTodo] = useState<Todo | null>(null);
  
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    priority: "High" | "Medium" | "Low";
    status: "未完了" | "完了";
  }>({
    title: "",
    description: "",
    priority: "Medium",
    status: "未完了"
  });

  useEffect(() => {
    if (id) {
      const foundTodo = todos.find(t => t.id === parseInt(id));
      if (foundTodo) {
        setTodo(foundTodo);
        setFormData({
          title: foundTodo.title,
          description: foundTodo.description,
          priority: foundTodo.priority,
          status: foundTodo.status
        });
      } else {
        navigate('/todos/edit');
      }
    }
  }, [id, todos, navigate]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    if (!todo) return;
    
    const updatedTodo: Todo = {
      ...todo,
      ...formData,
      updated_at: new Date().toISOString()
    };
    
    setTodos(prevTodos => 
      prevTodos.map(t => 
        t.id === updatedTodo.id ? updatedTodo : t
      )
    );
    
    navigate('/todos/edit');
  };

  const handleCancel = () => {
    navigate('/todos/edit');
  };

  if (!todo) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => navigate('/todos/edit')}
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              ← 戻る
            </Button>
            <h1 className="text-3xl font-bold text-gray-800">タスク編集</h1>
          </div>
        </div>

        {/* 編集フォーム */}
        <Card>
          <CardHeader>
            <CardTitle>タスクの詳細を編集</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* タイトル */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                タイトル <span className="text-red-500">*</span>
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="タスクのタイトルを入力してください"
                className="w-full"
                required
              />
            </div>

            {/* 説明 */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                詳細
              </Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="タスクの詳細な説明を入力してください"
                className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                rows={4}
              />
            </div>

            {/* 優先度 */}
            <div className="space-y-2">
              <Label htmlFor="priority" className="text-sm font-medium text-gray-700">
                優先度 <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.priority} onValueChange={(value) => handleInputChange('priority', value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="優先度を選択してください" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High (高)</SelectItem>
                  <SelectItem value="Medium">Medium (中)</SelectItem>
                  <SelectItem value="Low">Low (低)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* アクションボタン */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button
                onClick={handleCancel}
                variant="outline"
                className="px-6 py-2"
              >
                キャンセル
              </Button>
              <Button
                onClick={handleSave}
                className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white"
                disabled={!formData.title.trim()}
              >
                保存
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
