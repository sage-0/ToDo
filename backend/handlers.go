package main

import (
	"context"
	"net/http"
	"time"
	"todo/models"
	"github.com/gin-gonic/gin"
)

// ユーザーID取得
func getUserID(c *gin.Context) string {
	// クエリパラメータから取得
	if userID := c.Query("userID"); userID != "" {
		return userID
	}
	// ヘッダーから取得
	return c.GetHeader("X-User-ID")
}

// GetTodos ハンドラー
func GetTodos(c *gin.Context) {
	userID := getUserID(c)
	if userID == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "missing_user_id",
			Message: "userID is required",
		})
		return
	}

	ctx := context.Background()
	todos, err := todoRepo.GetTodosByUserID(ctx, userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "database_error",
			Message: "Failed to fetch todos",
		})
		return
	}

	c.JSON(http.StatusOK, models.GetTodosResponse{
		Todos: todos,
		Count: len(todos),
	})
}

func CreateTodo(c *gin.Context) {
	var req models.CreateTodoRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request body",
		})
		return
	}

	userID := getUserID(c)
	if userID == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "missing_user_id",
			Message: "userID is required",
		})
		return
	}

	// TodoIDを生成（簡単のため現在のUnix時間を使用）
	todoID := int(time.Now().Unix())

	todo := &models.Todo{
		UserID:      userID,
		TodoID:      todoID,
		TodoTask:    req.TodoTask,
		IsCompleted: false,
		Priority:    req.Priority,
		UpdatedAt:   time.Now(),
	}

	ctx := context.Background()
	err := todoRepo.CreateTodo(ctx, todo)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "database_error",
			Message: "Failed to create todo",
		})
		return
	}

	c.JSON(http.StatusCreated, todo)
}