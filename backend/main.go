package main

import "github.com/gin-gonic/gin"

func main() {
	r := gin.Default()
	r.GET("/todo")
	r.POST("/todo")
	r.DELETE("/todo/{id}")
	r.PATCH("/todo/{id}")
	r.Run() // 0.0.0.0:8080 でサーバーを立てます。
}
