import { PRIORITY, TODO_STATUS } from './constants/todoConstants';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-production-api.com' 
  : 'http://localhost:9000/api';

// 共通のHTTPクライアント設定
class ApiClient {
  private baseURL: string;
  private token: string | null = null;
  private userID: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  setToken(token: string | null) {
    this.token = token;
  }

  setUserID(userID: string | null) {
    this.userID = userID;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...(this.userID && { 'X-User-ID': this.userID }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// APIクライアントのインスタンスを作成
export const apiClient = new ApiClient(API_BASE_URL);

// Todo関連のAPI関数
export interface TodoResponse {
  userID: string;
  todoID: number;
  todoTask: string;
  isCompleted: boolean;
  priority: typeof PRIORITY[keyof typeof PRIORITY];
  updatedAt: string;
}

// フロントエンド用の変換インターフェース
export interface TodoApiResponse extends TodoResponse {
  // バックエンドからの生データ
}

// フロントエンド用のTodo型（App.tsxで使用）
export interface FrontendTodo {
  id: number;
  title: string;
  description: string;
  priority: typeof PRIORITY[keyof typeof PRIORITY];
  status: typeof TODO_STATUS[keyof typeof TODO_STATUS];
  created_at: string;
  updated_at: string;
}

export interface CreateTodoRequest {
  todoTask: string;
  priority: typeof PRIORITY[keyof typeof PRIORITY];
}

export interface UpdateTodoRequest {
  todoTask?: string;
  priority?: typeof PRIORITY[keyof typeof PRIORITY];
  isCompleted?: boolean;
}

// Todo API関数
export const todoApi = {
  // 全てのTodoを取得
  async getAllTodos(): Promise<TodoResponse[]> {
    const response = await apiClient.get<{ todos: TodoResponse[], count: number }>('/todo');
    return response.todos || [];
  },

  // 特定のTodoを取得
  async getTodoById(id: number): Promise<TodoResponse> {
    return apiClient.get<TodoResponse>(`/todo/${id}`);
  },

  // 新しいTodoを作成
  async createTodo(todo: CreateTodoRequest): Promise<TodoResponse> {
    return apiClient.post<TodoResponse>('/todo', todo);
  },

  // Todoを更新
  async updateTodo(id: number, todo: UpdateTodoRequest): Promise<TodoResponse> {
    return apiClient.patch<TodoResponse>(`/todo/${id}`, todo);
  },

  // Todoを削除
  async deleteTodo(id: number): Promise<void> {
    return apiClient.delete<void>(`/todo/${id}`);
  },

  // Todoのステータスを切り替え
  async toggleTodoStatus(id: number, isCompleted: boolean): Promise<TodoResponse> {
    return apiClient.patch<TodoResponse>(`/todo/${id}`, { isCompleted });
  },
};

// 認証関連のAPI関数
export interface SignInRequest {
  inputName: string;  // ユーザーが入力した文字列
  password: string;
}

export interface SignInResponse {
  userID: string;
  token: string;
  tokenExpiry: string; // ISO 8601 date string
}

export const authApi = {
  // サインイン
  async signIn(credentials: SignInRequest): Promise<SignInResponse> {
    const response = await apiClient.post<SignInResponse>('/todo/signin', credentials);
    // トークンとユーザーIDをAPIクライアントに設定
    apiClient.setToken(response.token);
    apiClient.setUserID(response.userID);
    return response;
  },

  // サインアウト
  async signOut(): Promise<void> {
    // バックエンドにサインアウトエンドポイントがないため、フロントエンドのみでトークンクリア
    apiClient.setToken(null);
    apiClient.setUserID(null);
  },

  // トークンの検証
  async verifyToken(token: string, userID: string): Promise<boolean> {
    try {
      apiClient.setToken(token);
      apiClient.setUserID(userID);
      // バックエンドに検証エンドポイントがないため、Todoの取得で代用
      await todoApi.getAllTodos();
      return true;
    } catch {
      apiClient.setToken(null);
      apiClient.setUserID(null);
      return false;
    }
  },
};

// エラーハンドリング用のヘルパー
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: Response
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
