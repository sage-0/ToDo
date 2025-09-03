import { useState } from "react";
import type { Todo } from "../App";

interface TodoFormData {
  title: string;
  description: string;
  priority: Todo['priority'];
}

const initialFormData: TodoFormData = {
  title: "",
  description: "",
  priority: "Medium"
};

export function useTodoForm() {
  const [formData, setFormData] = useState<TodoFormData>(initialFormData);

  const updateField = (field: keyof TodoFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const isValid = formData.title.trim().length > 0;

  return {
    formData,
    updateField,
    resetForm,
    isValid
  };
}
