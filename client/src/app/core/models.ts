export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  createdAt: string;
}

export interface TaskStats {
  todo: number;
  in_progress: number;
  done: number;
  total: number;
}

export type TaskInput = Partial<Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'dueDate'>>;
