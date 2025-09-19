// 優先度関連の定数
export const PRIORITY = {
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low"
} as const;

export const PRIORITY_OPTIONS = [
  { value: PRIORITY.HIGH, label: "High (高)" },
  { value: PRIORITY.MEDIUM, label: "Medium (中)" },
  { value: PRIORITY.LOW, label: "Low (低)" }
];

// ステータス関連の定数
export const TODO_STATUS = {
  PENDING: "未完了",
  COMPLETED: "完了"
} as const;

export const STATUS_OPTIONS = [
  { value: TODO_STATUS.PENDING, label: "未完了" },
  { value: TODO_STATUS.COMPLETED, label: "完了" }
];

// UI関連の定数
export const UI_CONSTANTS = {
  DRAG_THRESHOLD: -100, // ドラッグでの削除閾値
  DRAG_DELETE_HINT_THRESHOLD: -50, // 削除ヒント表示の閾値
  EMPTY_LIST_COUNT: 0 // 空リストの判定値
} as const;

// 優先度に応じたスタイルクラス
export const PRIORITY_STYLES = {
  [PRIORITY.HIGH]: 'bg-red-100 text-red-800',
  [PRIORITY.MEDIUM]: 'bg-yellow-100 text-yellow-800',
  [PRIORITY.LOW]: 'bg-green-100 text-green-800'
} as const;

// ステータスに応じたスタイルクラス
export const STATUS_STYLES = {
  COMPLETED_CONTAINER: 'bg-gray-100',
  ACTIVE_CONTAINER: 'bg-white',
  COMPLETED_TEXT: 'line-through text-gray-500',
  COMPLETED_DESCRIPTION: 'line-through text-gray-400',
  ACTIVE_DESCRIPTION: 'text-gray-600'
} as const;
