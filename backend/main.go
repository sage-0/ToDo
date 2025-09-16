package main

import (
	"log"
	"todo/database"
	"github.com/gin-gonic/gin"
	"github.com/gin-contrib/cors"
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

	// CORS設定を追加
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://localhost:3001", "http://localhost:8080"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization", "X-User-ID"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// ToDo一覧取得
	r.GET("/todo", GetTodos)

	// // ToDo追加
	r.POST("/todo", CreateTodo)

	// // ToDo削除
	// r.DELETE("/todo/:id", deleteTodo)

	// // ToDo更新
	// r.PATCH("/todo/:id", updateTodo)

	// ユーザー登録・ログイン
	r.POST("/todo/signin", SignIn)

	log.Println("Server starting on :8080")
	r.Run() // 0.0.0.0:8080 でサーバーを立てます。
}
