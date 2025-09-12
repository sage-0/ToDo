package main

import (
	"log"
	"todo/database"
	"github.com/gin-gonic/gin"
	// "todo/models"
)

var (
	userRepo *database.UserRepository
	todoRepo *database.TodoRepository
)

func databaseInitialize() {
	// DynamoDB初期化
	client, err := database.InitializeDynamoClient()
	if err != nil {
		log.Fatalf("failed to initialize DynamoDB client: %v", err)
	}
	log.Println("DynamoDB client initialized successfully")
	
	// Repositoryの初期化
	userRepo = database.NewUserRepository(client)
	todoRepo = database.NewTodoRepository(client)
	
	log.Println("Repositories initialized successfully")
}

func main() {
	// DynamoDB初期化
	databaseInitialize()

	// Ginの初期化
	r := gin.Default()

	// ToDo一覧取得
	r.GET("/todo", GetTodos)

	// // ToDo追加
	// r.POST("/todo", createTodo)

	// // ToDo削除
	// r.DELETE("/todo/:id", deleteTodo)

	// // ToDo更新
	// r.PATCH("/todo/:id", updateTodo)

	// ユーザー登録・ログイン
	r.POST("/todo/signin", signIn)

	log.Println("Server starting on :8080")
	r.Run() // 0.0.0.0:8080 でサーバーを立てます。
}
