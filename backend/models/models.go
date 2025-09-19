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
	Username    string    `json:"username" dynamodbav:"username"`     // UUID5で生成された一意なusername
	InputName   string    `json:"inputName" dynamodbav:"inputName"`   // ユーザーが入力した元の文字列
	Password    string    `json:"-" dynamodbav:"password"`             // JSONには含めない
	Token       string    `json:"token" dynamodbav:"token"`
	TokenExpiry time.Time `json:"tokenExpiry" dynamodbav:"tokenExpiry"`
}

// UUID5生成用の名前空間（固定値）
var usernameNamespace = uuid.MustParse("6ba7b810-9dad-11d1-80b4-00c04fd430c8")

// UUID生成のヘルパー関数
func GenerateUserID() string {
	return uuid.New().String()
}

// ユーザー入力文字列からUUID5でusernameを生成
func GenerateUsernameFromInput(inputName string) string {
	return uuid.NewSHA1(usernameNamespace, []byte(inputName)).String()
}

// JWT トークン生成のヘルパー関数（簡易版）
func GenerateToken(userID string) string {
	return "token_" + userID + "_" + uuid.New().String()[:8]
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
	InputName string `json:"inputName"` // ユーザーが入力した文字列
	Password  string `json:"password"`
}

type SignInResponse struct {
	UserID      string    `json:"userID"`
	Token       string    `json:"token"`
	TokenExpiry time.Time `json:"tokenExpiry"`
}
