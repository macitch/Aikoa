'use client';

import { User, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  id: string;
  name: string;
  role: string;
  capabilities?: string[];
  onEdit?: () => void;
  onDelete?: () => void;
};

export default function AgentCard({ name, role, capabilities, onEdit, onDelete }: Props) {
  return (
    <div className="bg-muted dark:bg-white/5 p-4 rounded-lg shadow flex items-start gap-3 relative">
      <div className="bg-[#3640FD] text-white rounded-full p-2">
        <User size={20} />
      </div>
      <div className="flex-1">
        <p className="font-medium">{name}</p>
        <p className="text-sm text-gray-500">Role: {role}</p>
        {capabilities && capabilities.length > 0 && (
          <p className="text-xs mt-1 text-gray-600 dark:text-gray-400 line-clamp-2">
            Capabilities: {capabilities.join(', ')}
          </p>
        )}
      </div>
      <div className="absolute top-2 right-2 flex gap-1">
        {onEdit && (
          <Button variant="ghost" size="icon" onClick={onEdit}>
            <Pencil className="w-4 h-4" />
          </Button>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              const confirmDelete = confirm('Are you sure you want to delete this agent?');
              if (confirmDelete) onDelete();
            }}
          >
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        )}
      </div>
    </div>
  );
}