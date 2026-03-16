'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Agent } from '../../types/agents';

export default function CreateAgentModal({
  onClose,
  onCreated,
  open = true,
  initialAgent,
}: {
  onClose: () => void;
  onCreated: (agent: Agent) => void;
  open?: boolean;
  initialAgent?: Agent;
}) {
  const [name, setName] = useState(initialAgent?.name || '');
  const [role, setRole] = useState(initialAgent?.role || '');
  const [capabilities, setCapabilities] = useState(
    initialAgent?.capabilities?.join(', ') || ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = Boolean(initialAgent);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('access_token');
      const payload = {
        name,
        role,
        capabilities: capabilities
          .split(',')
          .map((s) => s.trim())
          .filter((s) => s.length > 0),
      };

      const res = await fetch(
        isEditing
          ? `http://localhost:8000/agents/${initialAgent!.id}`
          : 'http://localhost:8000/agents',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) throw new Error('Failed to save agent');

      const data = await res.json();
      onCreated(data);
      onClose();
    } catch (err) {
      setError('Failed to save agent. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Agent' : 'Create New Agent'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Agent Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="Role (e.g. Designer)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
          <Textarea
            placeholder="Capabilities (comma-separated)"
            value={capabilities}
            onChange={(e) => setCapabilities(e.target.value)}
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button onClick={handleSubmit} disabled={loading} className="w-full">
            {loading
              ? isEditing
                ? 'Saving...'
                : 'Creating...'
              : isEditing
              ? 'Save Changes'
              : 'Create Agent'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}