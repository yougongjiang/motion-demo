// AI Response Types

export type AIAction =
  | 'create_layer'
  | 'update_layer'
  | 'delete_layer'
  | 'add_animation'
  | 'update_animation'
  | 'delete_animation'
  | 'update_canvas'
  | 'clear_all';

export interface AIResponse {
  action: AIAction;
  targetId?: string;
  payload: Record<string, unknown>;
  message: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isLoading?: boolean;
  error?: string;
}


