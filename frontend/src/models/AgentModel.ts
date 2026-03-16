export interface AgentModel {
  id: string;
  name: string;
  role: string;
  description?: string;
  capabilities?: string[];
  created_at?: string;
  model?: string;
}
