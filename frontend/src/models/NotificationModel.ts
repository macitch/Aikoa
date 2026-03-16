import { Timestamp } from 'firebase/firestore';

export interface NotificationModel {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Timestamp;
}