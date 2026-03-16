'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, MessageCircle } from 'lucide-react';
import TaskCard from './TaskCard';
import CreateEditTaskModal from './CreateEditTaskModal';
import AgentChatPanel from '../AgentChat/AgentChatPanel';
import { TaskModel } from '../../models/TaskModel';
import { Agent } from '../../types/agents';

export default function TaskList() {
  const [tasks, setTasks] = useState<TaskModel[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskModel | undefined>(undefined);
  const [chatTaskId, setChatTaskId] = useState<string | undefined>(undefined);
  const [chatAgentId, setChatAgentId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch('http://localhost:8000/tasks', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error('Failed to fetch tasks');
        const data = await res.json();
        setTasks(data);
      } catch (err) {
        console.error('Error fetching tasks:', err);
      }
    };

    const fetchAgents = async () => {
      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch('http://localhost:8000/agents', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error('Failed to fetch agents');
        const data = await res.json();
        setAgents(data);
      } catch (err) {
        console.error('Error fetching agents:', err);
      }
    };

    fetchTasks();
    fetchAgents();
  }, []);

  const handleSave = (task: TaskModel) => {
    setTasks((prev) =>
      prev.some((t) => t.id === task.id)
        ? prev.map((t) => (t.id === task.id ? task : t)) 
        : [...prev, task] 
    );
  };

  const handleEdit = (task: TaskModel) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
  const token = localStorage.getItem('access_token');
  if (!token) return;

  try {
    const res = await fetch(`http://localhost:8000/tasks/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) throw new Error('Failed to delete task');

    setTasks((prev) => prev.filter((t) => t.id !== id));
  } catch (err) {
    console.error('Error deleting task:', err);
  }
};

  const handleChat = (task: TaskModel) => {
    if (task.agentId) {
      setChatTaskId(task.id);
      setChatAgentId(task.agentId);
    }
  };

  const handleCancel = async (taskId: string) => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:8000/tasks/${taskId}/cancel`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to cancel task');

      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      console.error('Error cancelling task:', err);
    }
  };

  const handlePostpone = async (taskId: string) => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    try {
      const res = await fetch(`http://localhost:8000/tasks/${taskId}/postpone`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error('Failed to postpone task');

      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      console.error('Error postponing task:', err);
    }
  };

  const agentsMap = Object.fromEntries(agents.map((agent) => [agent.id, agent]));

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <Button
          onClick={() => {
            setEditingTask(undefined);
            setModalOpen(true);
          }}
        >
          <PlusCircle className="mr-2 h-5 w-5" />
          New Task
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map((task) => (
          <div key={task.id} className="relative">
            <TaskCard
              task={task}
              onEdit={handleEdit}
              onDelete={handleDelete}
              agentsMap={agentsMap}
              onOpenChat={handleChat}
              onCancel={handleCancel}
              onPostpone={handlePostpone}
            />
          </div>
        ))}
      </div>

      <CreateEditTaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialTask={editingTask}
      />

      {chatAgentId && (
        <AgentChatPanel
          agentId={chatAgentId}
          taskId={chatTaskId}
          onClose={() => {
            setChatAgentId(undefined);
            setChatTaskId(undefined);
          }}
        />
      )}
    </div>
  );
}