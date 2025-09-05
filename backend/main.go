package main

import (
	"github.com/gin-gonic/gin"
)

func main() {
	r := gin.Default()

	// ToDo一覧取得
	r.GET("/todo", getTodos)

	// ToDo追加
	r.POST("/todo", createTodo)

	// ToDo削除
	r.DELETE("/todo/:id", deleteTodo)

	// ToDo更新
	r.PATCH("/todo/:id", updateTodo)

	// ユーザー登録・ログイン
	r.POST("/todo/signin", signIn)

	r.Run() // 0.0.0.0:8080 でサーバーを立てます。
}
