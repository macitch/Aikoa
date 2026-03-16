'use client';

import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AgentCard from './AgentCard';
import CreateAgentModal from './CreateAgentModal';
import { Agent } from '../../types/agents';

export default function AgentList() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;

  useEffect(() => {
    const fetchAgents = async () => {
      if (!token) {
        setAuthError(true);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('http://localhost:8000/agents', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          setAuthError(true);
          throw new Error('Unauthorized');
        }

        if (!res.ok) throw new Error('Failed to fetch agents');
        const data = await res.json();
        setAgents(data);
      } catch (err) {
        console.error('Error fetching agents:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, [token]);

  const handleCreatedOrUpdated = (agent: Agent) => {
    setAgents((prev) => {
      const index = prev.findIndex((a) => a.id === agent.id);
      if (index !== -1) {
        const updated = [...prev];
        updated[index] = agent;
        return updated;
      } else {
        return [...prev, agent];
      }
    });
    setModalOpen(false);
    setEditingAgent(null);
  };

  const handleEdit = (agent: Agent) => {
    setEditingAgent(agent);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:8000/agents/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error('Failed to delete agent');
      setAgents((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error('Error deleting agent:', err);
    }
  };

  if (loading) return <p>Loading agents...</p>;
  if (authError)
    return (
      <p className="text-red-500 dark:text-red-400">
        You are not authorized. Please log in again.
      </p>
    );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Agents</h1>
        <Button onClick={() => {
          setEditingAgent(null);
          setModalOpen(true);
        }}>
          <PlusCircle className="mr-2 h-5 w-5" />
          New Agent
        </Button>
      </div>

      {agents.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 italic">
          No agents found. Create one to get started.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              {...agent}
              onEdit={() => handleEdit(agent)}
              onDelete={() => handleDelete(agent.id)}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <CreateAgentModal
          onClose={() => {
            setModalOpen(false);
            setEditingAgent(null);
          }}
          onCreated={handleCreatedOrUpdated}
          initialAgent={editingAgent || undefined}
        />
      )}
    </div>
  );
}