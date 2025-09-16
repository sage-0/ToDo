package main

import (
	"context"
	"net/http"
	"strconv"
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

// signin ハンドラー
func SignIn(c *gin.Context) {
	var req models.SignInRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request body",
		})
		return
	}

	// 簡易的な認証処理（実際のアプリケーションでは適切な認証を実装してください）
	if req.UserName == "user" && req.Password == "password" {
		c.JSON(http.StatusOK, models.SignInResponse{
			UserID: "12345", // 実際のユーザーIDを返す
			Token:  "dummy-token", // 実際のトークンを返す
		})
	} else {
		c.JSON(http.StatusUnauthorized, models.ErrorResponse{
			Error:   "authentication_failed",
			Message: "Invalid username or password",
		})
	}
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
// updateTodo ハンドラー
func updateTodo(c *gin.Context) {
	userID := getUserID(c)
	if userID == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "missing_user_id",
			Message: "userID is required",
		})
		return
	}

	todoID, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_todo_id",
			Message: "todoID must be a number",
		})
		return
	}

	var req models.Todo
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "invalid_request",
			Message: "Invalid request body",
		})
		return
	}

	ctx := context.Background()
	todo, err := todoRepo.GetTodo(ctx, userID, todoID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "database_error",
			Message: "Failed to fetch todo",
		})
		return
	}
	if todo == nil {
		c.JSON(http.StatusNotFound, models.ErrorResponse{
			Error:   "todo_not_found",
			Message: "Todo not found",
		})
		return
	}

	// 更新フィールドの設定
	if req.TodoTask != "" {
		todo.TodoTask = req.TodoTask
	}
	if req.Priority != "" {
		todo.Priority = req.Priority
	}
	
	todo.IsCompleted = req.IsCompleted


	if err := todoRepo.UpdateTodo(ctx, todo); err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "database_error",
			Message: "Failed to update todo",
		})
		return
	}

	c.JSON(http.StatusOK, todo)
}
// DeleteTodo ハンドラー
func DeleteTodo(c *gin.Context) {
	userID := getUserID(c)
	if userID == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "missing_user_id",
			Message: "userID is required",
		})
	}

	todoIDParam := c.Param("id")
	if todoIDParam == "" {
		c.JSON(http.StatusBadRequest, models.ErrorResponse{
			Error:   "missing_todo_id",
			Message: "todoID is required",
		})
	}

	ctx := context.Background()
	err := todoRepo.DeleteTodo(ctx, userID, todoIDParam)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "database_error",
			Message: "Failed to delete todo",
		})
	}

	c.Status(http.StatusNoContent)
}