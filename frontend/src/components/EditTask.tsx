import { useState } from "react";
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

interface EditTaskProps {
  todo: Todo;
  onBack: () => void;
  onSave: (updatedTodo: Todo) => void;
}

export function EditTask({ todo, onBack, onSave }: EditTaskProps) {
  const [formData, setFormData] = useState({
    title: todo.title,
    description: todo.description,
    priority: todo.priority,
    status: todo.status
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    const updatedTodo: Todo = {
      ...todo,
      ...formData,
      updated_at: new Date().toISOString()
    };
    onSave(updatedTodo);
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

            {/* 作成日時・更新日時 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">作成日時</Label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-600">
                  {new Date(todo.created_at).toLocaleString('ja-JP')}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">最終更新日時</Label>
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-600">
                  {new Date(todo.updated_at).toLocaleString('ja-JP')}
                </div>
              </div>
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

        {/* プレビュー */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>プレビュー</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`border rounded-lg p-4 shadow-sm ${
              formData.status === '完了' ? 'bg-gray-100' : 'bg-white'
            }`}>
              <div className="flex items-start gap-4">
                {/* チェックマーク */}
                <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                  formData.status === '完了' 
                    ? 'bg-green-500 border-green-500 text-white' 
                    : 'border-gray-300'
                }`}>
                  {formData.status === '完了' && (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                
                {/* タスク内容 */}
                <div className="flex-1">
                  <h3 className={`font-semibold text-lg ${formData.status === '完了' ? 'line-through text-gray-500' : ''}`}>
                    {formData.title || 'タイトルを入力してください'}
                  </h3>
                  <p className={`mt-1 ${formData.status === '完了' ? 'line-through text-gray-400' : 'text-gray-600'}`}>
                    {formData.description || '説明がありません'}
                  </p>
                  <div className="flex gap-4 mt-2 text-sm">
                    <span className={`px-2 py-1 rounded ${
                      formData.priority === 'High' ? 'bg-red-100 text-red-800' :
                      formData.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {formData.priority}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
