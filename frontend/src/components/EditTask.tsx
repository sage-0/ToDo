import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/ui/loading";
import { FormField, TextField, TextAreaField, SelectField } from "@/components/form/FormFields";
import { PageHeader, FormActions } from "@/components/layout/PageComponents";
import { useTodoEdit } from "@/hooks/useTodoEdit";
import { PRIORITY_OPTIONS, STATUS_OPTIONS, TODO_STATUS } from "@/constants/todoConstants";
import { todoApi } from "../api";
import type { Todo } from "../App";
import { convertApiResponseToTodo } from "../App";

interface EditTaskProps {
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
}

export function EditTask({ todos, setTodos }: EditTaskProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { todo, formData, updateField, isValid } = useTodoEdit(id, todos);

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!todo || !isValid || isSaving) return;
    
    setIsSaving(true);
    
    try {
      // APIでTodoを更新
      const todoTask = formData.description 
        ? `${formData.title} - ${formData.description}`
        : formData.title;
      
      const isCompleted = formData.status === TODO_STATUS.COMPLETED;
      
      await todoApi.updateTodo(todo.id, {
        todoTask,
        priority: formData.priority,
        isCompleted
      });
      
      // 更新後、最新のTodoリストを取得
      const updatedTodos = await todoApi.getAllTodos();
      const convertedTodos = updatedTodos.map((apiTodo): Todo => {
        const parts = apiTodo.todoTask.split(' - ');
        const title = parts[0] || apiTodo.todoTask;
        const description = parts.length > 1 ? parts.slice(1).join(' - ') : '';
        
        return {
          id: apiTodo.todoID,
          title,
          description,
          priority: apiTodo.priority,
          status: apiTodo.isCompleted ? TODO_STATUS.COMPLETED : TODO_STATUS.PENDING,
          created_at: apiTodo.updatedAt,
          updated_at: apiTodo.updatedAt
        };
      });
      setTodos(convertedTodos);
      
      toast.success('タスクを更新しました');
      navigate('/todos/edit');
    } catch (error) {
      console.error('タスク更新エラー:', error);
      toast.error('タスクの更新に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate('/todos/edit');
  };

  if (!todo) {
    return <LoadingSpinner message="タスクを読み込み中..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <PageHeader 
          title="タスク編集"
          onBack={() => navigate('/todos/edit')}
        />

        <Card>
          <CardHeader>
            <CardTitle>タスクの詳細を編集</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField label="タイトル" required>
              <TextField
                id="title"
                value={formData.title}
                onChange={(value) => updateField('title', value)}
                placeholder="タスクのタイトルを入力してください"
                required
              />
            </FormField>

            <FormField label="詳細">
              <TextAreaField
                id="description"
                value={formData.description}
                onChange={(value) => updateField('description', value)}
                placeholder="タスクの詳細な説明を入力してください"
                rows={4}
              />
            </FormField>

            <FormField label="優先度" required>
              <SelectField
                value={formData.priority}
                onChange={(value) => updateField('priority', value)}
                placeholder="優先度を選択してください"
                options={PRIORITY_OPTIONS}
              />
            </FormField>

            <FormField label="ステータス" required>
              <SelectField
                value={formData.status}
                onChange={(value) => updateField('status', value)}
                placeholder="ステータスを選択してください"
                options={STATUS_OPTIONS}
              />
            </FormField>

            <FormActions
              onCancel={handleCancel}
              onSubmit={handleSave}
              submitText={isSaving ? "保存中..." : "保存"}
              submitDisabled={!isValid || isSaving}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
