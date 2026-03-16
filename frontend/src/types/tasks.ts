export type TaskStatus =
  | 'To Do'
  | 'In Progress'
  | 'Scheduled'
  | 'Postponed'
  | 'Done'
  | 'Cancelled'
  | 'Failed';

export const TASK_STATUSES: TaskStatus[] = [
  'To Do',
  'In Progress',
  'Scheduled',
  'Postponed',
  'Done',
  'Cancelled',
  'Failed',
];

export const statusColor: Record<TaskStatus, string> = {
  'To Do': 'bg-gray-500',
  'In Progress': 'bg-yellow-500',
  Scheduled: 'bg-purple-500',
  Postponed: 'bg-orange-500',
  Done: 'bg-green-500',
  Cancelled: 'bg-red-500',
  Failed: 'bg-red-600',
};