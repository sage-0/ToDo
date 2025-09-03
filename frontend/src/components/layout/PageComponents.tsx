import { Button } from "@/components/ui/button";

interface PageHeaderProps {
  title: string;
  onBack: () => void;
  backButtonText?: string;
}

export function PageHeader({ title, onBack, backButtonText = "← 戻る" }: PageHeaderProps) {
  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center space-x-4">
        <Button 
          onClick={onBack}
          variant="outline"
          className="border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          {backButtonText}
        </Button>
        <h1 className="text-3xl font-bold text-gray-800">{title}</h1>
      </div>
    </div>
  );
}

interface FormActionsProps {
  onCancel: () => void;
  onSubmit: () => void;
  submitText?: string;
  cancelText?: string;
  submitDisabled?: boolean;
}

export function FormActions({ 
  onCancel, 
  onSubmit, 
  submitText = "作成", 
  cancelText = "キャンセル",
  submitDisabled = false 
}: FormActionsProps) {
  return (
    <div className="flex justify-end space-x-4 pt-8 border-t border-gray-200">
      <Button
        onClick={onCancel}
        variant="outline"
        className="px-6 py-2"
      >
        {cancelText}
      </Button>
      <Button
        onClick={onSubmit}
        className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white"
        disabled={submitDisabled}
      >
        {submitText}
      </Button>
    </div>
  );
}
