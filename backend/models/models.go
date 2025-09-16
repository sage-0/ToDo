package models

import (
	"time"
	"github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
	"github.com/aws/aws-sdk-go-v2/service/dynamodb/types"
	"github.com/google/uuid"
)

type Todo struct {
	UserID      string    `json:"userID" dynamodbav:"userID"`
	TodoID      int       `json:"todoID" dynamodbav:"todoID"`
	TodoTask    string    `json:"todoTask" dynamodbav:"todoTask"`
	IsCompleted bool      `json:"isCompleted" dynamodbav:"isCompleted"`
	Priority    string    `json:"priority" dynamodbav:"priority"`
	UpdatedAt   time.Time `json:"updatedAt" dynamodbav:"updatedAt"`
}

type User struct {
	UserID      string    `json:"userID" dynamodbav:"userID"`
	UserName    string    `json:"userName" dynamodbav:"userName"`
	Token       string    `json:"token" dynamodbav:"token"`
	TokenExpiry time.Time `json:"tokenExpiry" dynamodbav:"tokenExpiry"`
}

// UUID5生成のヘルパー関数
func GenerateUserID(namespace uuid.UUID, name string) string {
	return uuid.NewSHA1(namespace, []byte(name)).String()
}

// UUID検証のヘルパー関数
func (u *User) IsValidUserID() bool {
	_, err := uuid.Parse(u.UserID)
	return err == nil
}

// DynamoDB用の属性値に変換
func (t *Todo) MarshalMap() (map[string]types.AttributeValue, error) {
	return attributevalue.MarshalMap(t)
}

// DynamoDB属性値から構造体に変換
func (t *Todo) UnmarshalMap(item map[string]types.AttributeValue) error {
	return attributevalue.UnmarshalMap(item, t)
}

// DynamoDB用の属性値に変換
func (u *User) MarshalMap() (map[string]types.AttributeValue, error) {
	return attributevalue.MarshalMap(u)
}

// DynamoDB属性値から構造体に変換
func (u *User) UnmarshalMap(item map[string]types.AttributeValue) error {
	return attributevalue.UnmarshalMap(item, u)
}

type CreateTodoRequest struct {
	TodoTask string `json:"todoTask" binding:"required"`
	Priority string `json:"priority"`
}

type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
}

type GetTodosResponse struct {
	Todos []Todo `json:"todos"`
	Count int    `json:"count"`
}

type SignInRequest struct {
	UserName string `json:"userName"`
	Password string `json:"password"`
}

type SignInResponse struct {
	UserID string `json:"userID"`
	Token  string `json:"token"`
}