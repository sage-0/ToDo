import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Todo } from "../App";

interface CreateToDoProps {
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
}

export function CreateToDo({ todos, setTodos }: CreateToDoProps) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    priority: Todo['priority'];
  }>({
    title: "",
    description: "",
    priority: "Medium"
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      alert("タイトルを入力してください");
      return;
    }

    // ToDoを追加
    const newTodo: Todo = {
      id: Date.now(), // 簡単なID生成
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: "未完了",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    setTodos(prevTodos => [...prevTodos, newTodo]);

    // 成功メッセージ
    // Toast通知を表示
    toast.success('ToDoが正常に作成されました！', {
      duration: 3000,
      position: 'top-right',
    });
    navigate('/todos');
  };

  const handleCancel = () => {
    navigate('/todos');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => navigate('/todos')}
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              ← 戻る
            </Button>
            <h1 className="text-3xl font-bold text-gray-800">新規ToDo作成</h1>
          </div>
        </div>

        {/* 作成フォーム */}
        <Card>
          <CardHeader>
            <CardTitle>新しいタスクを作成</CardTitle>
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
                説明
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
            <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200">
              <Button
                onClick={handleCancel}
                variant="outline"
                className="px-6 py-2"
              >
                キャンセル
              </Button>
              <Button
                onClick={handleSubmit}
                className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white"
                disabled={!formData.title.trim()}
              >
                作成
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}