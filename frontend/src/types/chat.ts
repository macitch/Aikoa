export interface Message {
  sender: 'user' | 'agent';
  message: string;
  createdAt: string;
}