'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, MessageCircle, X, Clock, MoreVertical } from 'lucide-react';
import { TaskModel } from '../../models/TaskModel';
import { statusColor } from '../../types/tasks';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Agent } from '@/types/agents';

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  agentsMap,
  onOpenChat,
  onCancel,
  onPostpone,
}: {
  task: TaskModel;
  onEdit?: (task: TaskModel) => void;
  onDelete?: (taskId: string) => void;
  agentsMap?: Record<string, Agent>;
  onOpenChat?: (task: TaskModel) => void;
  onCancel?: (taskId: string) => void;
  onPostpone?: (taskId: string) => void;
}) {
  const assignedAgent = task.agentId ? agentsMap?.[task.agentId] : null;

  const localDueDate =
    task.dueDate &&
    new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(task.dueDate));

  return (
    <Card className="w-full shadow-sm hover:shadow-md transition duration-200">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{task.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{task.description}</p>

            {localDueDate && (
              <p className="text-xs text-muted-foreground mt-2">
                Due: {localDueDate}
              </p>
            )}

            {assignedAgent && (
              <p className="text-xs text-muted-foreground mt-1 italic">
                Assigned to: {assignedAgent.name} ({assignedAgent.role})
              </p>
            )}

            <Badge className={`mt-2 ${statusColor[task.status] || 'bg-gray-400'}`}>
              {task.status}
            </Badge>
          </div>

          <div className="flex gap-2 items-start">
            {onOpenChat && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChat(task)}
                title="Chat"
              >
                <MessageCircle className="w-4 h-4 text-blue-500" />
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(task)}>
                    <Pencil className="w-4 h-4 mr-2" /> Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem onClick={() => onDelete(task.id)}>
                    <Trash2 className="w-4 h-4 mr-2 text-red-500" /> Delete
                  </DropdownMenuItem>
                )}
                {onCancel && (
                  <DropdownMenuItem onClick={() => onCancel(task.id)}>
                    <X className="w-4 h-4 mr-2 text-red-600" /> Cancel
                  </DropdownMenuItem>
                )}
                {onPostpone && (
                  <DropdownMenuItem onClick={() => onPostpone(task.id)}>
                    <Clock className="w-4 h-4 mr-2 text-yellow-500" /> Postpone
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}