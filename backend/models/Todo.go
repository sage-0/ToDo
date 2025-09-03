package models

type Todo struct {
	UserID      string `json:"userID" dynamodbav:"userID"`
	TodoID      int    `json:"todoID" dynamodbav:"todoID"`
	TodoTask    string `json:"todoTask" dynamodbav:"todo_task"`
	IsCompleted bool   `json:"isCompleted" dynamodbav:"is_completed"`
	Priority    string `json:"priority" dynamodbav:"priority"`
	UpdatedAt   string `json:"updatedAt" dynamodbav:"update_at"`
}

type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
}

type GetTodosResponse struct {
	Todos []Todo `json:"todos"`
	Count int    `json:"count"`
}