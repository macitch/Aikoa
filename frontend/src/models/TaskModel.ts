import { TaskStatus } from '../types/tasks';

export interface TaskModel {
  id: string;
  title: string;
  description: string;
  dueDate?: string | null;
  scheduledAt?: string | null;
  status: TaskStatus;
  agentId?: string;
  projectId?: string | null;
  output?: string;
  createdAt?: string;
  updatedAt?: string;
}