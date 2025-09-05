package models

import (
    "time"
    "github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
)

type User struct {
    UserID      string    `dynamodbav:"userID"`
    UserName    string    `dynamodbav:"userName"`
    Token       string    `dynamodbav:"token"`
    TokenExpiry time.Time `dynamodbav:"tokenExpiry"`
}

// DynamoDB用の属性値に変換
func (u *User) MarshalMap() (map[string]interface{}, error) {
    return attributevalue.MarshalMap(u)
}

// DynamoDB属性値から構造体に変換
func (u *User) UnmarshalMap(item map[string]interface{}) error {
    return attributevalue.UnmarshalMap(item, u)
}