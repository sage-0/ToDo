package models

import (
    "time"
    "github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue"
)

type Todo struct {
    UserID      string    `dynamodbav:"userID"`
    TodoID      int       `dynamodbav:"todoID"`
    TodoTask    string    `dynamodbav:"todoTask"`
    IsCompleted bool      `dynamodbav:"isCompleted"`
    Priority    string    `dynamodbav:"priority"`
    UpdatedAt   time.Time `dynamodbav:"updatedAt"`
}

func (t *Todo) MarshalMap() (map[string]interface{}, error) {
    return attributevalue.MarshalMap(t)
}

func (t *Todo) UnmarshalMap(item map[string]interface{}) error {
    return attributevalue.UnmarshalMap(item, t)
}