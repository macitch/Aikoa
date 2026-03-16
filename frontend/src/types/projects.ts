export type Project = {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  agentIds?: string[];
  createdAt?: string;
  updatedAt?: string;
  deadline?: string;
  status: 'active' | 'paused' | 'completed';
};