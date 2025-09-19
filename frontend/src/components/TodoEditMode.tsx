import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { todoApi } from "../api";
import type { Todo } from "../App";
import { convertApiResponseToTodo } from "../App";
import { 
  TODO_STATUS, 
  PRIORITY_STYLES, 
  STATUS_STYLES, 
  UI_CONSTANTS 
} from "../constants/todoConstants";

interface TodoEditModeProps {
  todos: Todo[];
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
}

export function TodoEditMode({ todos, setTodos }: TodoEditModeProps) {
  const navigate = useNavigate();
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);
  const [dragOffset, setDragOffset] = useState(0);

  const handleDeleteTodo = async (id: number) => {
    try {
      // APIでTodoを削除
      await todoApi.deleteTodo(id);
      
      // 削除後、最新のTodoリストを取得して更新
      const updatedTodos = await todoApi.getAllTodos();
      const convertedTodos = updatedTodos.map(convertApiResponseToTodo);
      setTodos(convertedTodos);
      
      toast.success('タスクを削除しました');
    } catch (error) {
      console.error('タスク削除エラー:', error);
      toast.error('タスクの削除に失敗しました');
    }
  };

  const handleEditTodo = (todo: Todo) => {
    navigate(`/todos/edit/${todo.id}`);
  };

  const handleDragStart = (e: React.DragEvent, todo: Todo) => {
    setDraggedTodo(todo);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    if (draggedTodo && dragOffset < UI_CONSTANTS.DRAG_THRESHOLD) {
      // 右から左にドラッグした場合は削除
      handleDeleteTodo(draggedTodo.id);
    }
    setDraggedTodo(null);
    setDragOffset(0);
  };

  const handleMouseDown = (e: React.MouseEvent, todo: Todo) => {
    const startX = e.clientX;
    setDraggedTodo(todo);

    const handleMouseMove = (e: MouseEvent) => {
      const currentX = e.clientX;
      const offset = currentX - startX;
      setDragOffset(offset);
    };

    const handleMouseUp = () => {
      if (draggedTodo && dragOffset < UI_CONSTANTS.DRAG_THRESHOLD) {
        handleDeleteTodo(draggedTodo.id);
      }
      setDraggedTodo(null);
      setDragOffset(0);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => navigate('/todos')}
              variant="outline"
              className="border-red-300 text-red-700 hover:bg-red-50 bg-red-100"
            >
              編集
            </Button>
            <h1 className="text-3xl font-bold text-gray-800">ToDo編集</h1>
          </div>
        </div>

        {/* ToDo一覧 */}
        <Card>
          <CardHeader>
            <CardTitle>ToDo編集モード</CardTitle>
          </CardHeader>
          <CardContent>
            {todos.length === UI_CONSTANTS.EMPTY_LIST_COUNT ? (
              <p className="text-gray-500 text-center py-8">ToDoが登録されていません。</p>
            ) : (
              <div className="space-y-4">
                {todos.map((todo) => {
                  const isCompleted = todo.status === TODO_STATUS.COMPLETED;
                  const isCurrentlyDragged = draggedTodo?.id === todo.id;
                  const showDeleteHint = isCurrentlyDragged && dragOffset < UI_CONSTANTS.DRAG_DELETE_HINT_THRESHOLD;
                  
                  return (
                    <div 
                      key={todo.id} 
                      className={`border rounded-lg p-4 shadow-sm transition-all duration-200 cursor-pointer ${
                        isCompleted ? STATUS_STYLES.COMPLETED_CONTAINER : STATUS_STYLES.ACTIVE_CONTAINER
                      } ${isCurrentlyDragged ? 'z-10' : ''}`}
                      style={{
                        transform: isCurrentlyDragged ? `translateX(${dragOffset}px)` : 'translateX(0)',
                        opacity: showDeleteHint ? 0.7 : 1
                      }}
                      draggable
                      onDragStart={(e) => handleDragStart(e, todo)}
                      onDragEnd={handleDragEnd}
                      onMouseDown={(e) => handleMouseDown(e, todo)}
                    >
                      <div className="flex items-start gap-4">
                        {/* チェックマーク */}
                        <button
                          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                            isCompleted
                              ? 'bg-green-500 border-green-500 text-white' 
                              : 'border-gray-300'
                          }`}
                          disabled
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

                        {/* 編集・削除ボタン */}
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleEditTodo(todo)}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2"
                          >
                            編集
                          </Button>
                          <Button
                            onClick={() => handleDeleteTodo(todo.id)}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2"
                          >
                            削除
                          </Button>
                        </div>
                      </div>

                      {/* ドラッグヒント */}
                      {showDeleteHint && (
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-red-500 font-bold">
                          ← 削除
                        </div>
                      )}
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
