import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, TextField, TextAreaField, SelectField } from "@/components/form/FormFields";
import { PageHeader, FormActions } from "@/components/layout/PageComponents";
import { useTodoForm } from "@/hooks/useTodoForm";
import { PRIORITY_OPTIONS } from "@/constants/todoConstants";
import type { Todo } from "../App";

interface CreateToDoProps {
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
}

export function CreateToDo({ todos, setTodos }: CreateToDoProps) {
  const navigate = useNavigate();
  const { formData, updateField, isValid } = useTodoForm();

  const handleSubmit = async () => {
    if (!isValid) {
      alert("タイトルを入力してください");
      return;
    }

    const newTodo: Todo = {
      id: Date.now(),
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: "未完了",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    setTodos(prevTodos => [...prevTodos, newTodo]);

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
        <PageHeader 
          title="新規ToDo作成"
          onBack={() => navigate('/todos')}
        />

        <Card>
          <CardHeader>
            <CardTitle>新しいタスクを作成</CardTitle>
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

            <FormField label="説明">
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

            <FormActions
              onCancel={handleCancel}
              onSubmit={handleSubmit}
              submitDisabled={!isValid}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}