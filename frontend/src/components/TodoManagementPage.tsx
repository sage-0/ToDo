import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { todoApi } from "../api";
import type { Todo } from "../App";
import { convertApiResponseToTodo } from "../App";
import { 
  TODO_STATUS, 
  PRIORITY, 
  PRIORITY_STYLES, 
  STATUS_STYLES, 
  UI_CONSTANTS 
} from "../constants/todoConstants";

interface TodoManagementPageProps {
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
  onLogout: () => void;
}

export function TodoManagementPage({ todos, setTodos, onLogout }: TodoManagementPageProps) {
  const navigate = useNavigate();
  const handleToggleStatus = async (todo: Todo) => {
    try {
      // ステータスの切り替え: 未完了 ⇔ 完了
      const newIsCompleted = todo.status === TODO_STATUS.PENDING;
      
      // APIでステータスを更新
      await todoApi.toggleTodoStatus(todo.id, newIsCompleted);
      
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
      
      toast.success('ステータスを更新しました');
    } catch (error) {
      console.error('ステータス更新エラー:', error);
      toast.error('ステータスの更新に失敗しました');
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => navigate('/todos/edit')}
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              編集
            </Button>
            <h1 className="text-3xl font-bold text-gray-800">ToDo管理画面</h1>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              className="bg-blue-500 hover:bg-blue-600 rounded-full w-10 h-10 p-0 flex items-center justify-center"
              title="新規作成"
              onClick={() => navigate('/todos/create')}
            >
              ➕
            </Button>
            <Button 
              onClick={onLogout}
              variant="outline"
            >
              ログアウト
            </Button>
          </div>
        </div>

        {/* ToDo一覧 */}
        <Card>
          <CardHeader>
            <CardTitle>ToDo一覧</CardTitle>
          </CardHeader>
          <CardContent>
            {todos.length === UI_CONSTANTS.EMPTY_LIST_COUNT ? (
              <p className="text-gray-500 text-center py-8">ToDoが登録されていません。</p>
            ) : (
              <div className="space-y-4">
                {todos.map((todo) => {
                  const isCompleted = todo.status === TODO_STATUS.COMPLETED;
                  return (
                    <div key={todo.id} className={`border rounded-lg p-4 shadow-sm ${
                      isCompleted ? STATUS_STYLES.COMPLETED_CONTAINER : STATUS_STYLES.ACTIVE_CONTAINER
                    }`}>
                      <div className="flex items-start gap-4">
                        {/* チェックマーク */}
                        <button
                          onClick={() => handleToggleStatus(todo)}
                          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 hover:scale-110 ${
                            isCompleted
                              ? 'bg-green-500 border-green-500 text-white' 
                              : 'border-gray-300 hover:border-green-400'
                          }`}
                          title={`現在: ${todo.status} - クリックでステータス変更`}
                        >
                          {isCompleted && (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </button>
                        
                        {/* タスク内容 */}
                        <div className="flex-1">
                          <h3 className={`font-semibold text-lg ${isCompleted ? STATUS_STYLES.COMPLETED_TEXT : ''}`}>
                            {todo.title}
                          </h3>
                          <p className={`mt-1 ${isCompleted ? STATUS_STYLES.COMPLETED_DESCRIPTION : STATUS_STYLES.ACTIVE_DESCRIPTION}`}>
                            {todo.description}
                          </p>
                          <div className="flex gap-4 mt-2 text-sm">
                            <span className={`px-2 py-1 rounded ${PRIORITY_STYLES[todo.priority as keyof typeof PRIORITY_STYLES]}`}>
                              {todo.priority}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
