package main

import (
	"context"
	"net/http"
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
	}

	ctx := context.Background()
	todos, err := todoRepo.GetTodosByUserID(ctx, userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ErrorResponse{
			Error:   "database_error",
			Message: "Failed to fetch todos",
		})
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
