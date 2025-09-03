import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { Todo } from "../App";

interface TodoEditFormData {
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  status: "未完了" | "完了";
}

export function useTodoEdit(id: string | undefined, todos: Todo[]) {
  const navigate = useNavigate();
  const [todo, setTodo] = useState<Todo | null>(null);
  const [formData, setFormData] = useState<TodoEditFormData>({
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

  const updateField = (field: keyof TodoEditFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const isValid = formData.title.trim().length > 0;

  return {
    todo,
    formData,
    updateField,
    isValid
  };
}
