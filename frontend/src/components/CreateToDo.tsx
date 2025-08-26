import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CreateToDoProps {
  onBack: () => void;
}

export function CreateToDo({ onBack }: CreateToDoProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium" as "High" | "Medium" | "Low",
    status: "未完了" as "未完了" | "完了"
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

    // バックエンドがないため、モック処理
    console.log("新規ToDo作成:", {
      ...formData,
      id: Date.now(), // 仮のID
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // 本来のバックエンド処理（コメントアウト）
    /*
    try {
      const response = await fetch("http://localhost:8080/todo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onBack();
      } else {
        alert("ToDoの作成に失敗しました");
      }
    } catch (error) {
      alert("ネットワークエラーが発生しました");
    }
    */

    // 成功メッセージとページ遷移
    alert("ToDoを作成しました");
    onBack();
  };

  const handleCancel = () => {
    onBack();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={onBack}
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

            {/* ステータス */}
            <div className="space-y-2">
              <Label htmlFor="status" className="text-sm font-medium text-gray-700">
                ステータス <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="ステータスを選択してください" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="未完了">未完了</SelectItem>
                  <SelectItem value="完了">完了</SelectItem>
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