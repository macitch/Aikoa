'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Message } from '@/types/chat';

export default function AgentChatPanel({
  agentId,
  taskId,
  onClose,
}: {
  agentId: string;
  taskId?: string;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadChatHistory = async () => {
      if (!taskId) return;

      try {
        const token = localStorage.getItem('access_token');
        const res = await fetch(`http://localhost:8000/tasks/${taskId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch task');
        const task = await res.json();

        const initialMessages: Message[] = [];

        if (task.output) {
          initialMessages.push({
            sender: 'agent',
            message: task.output,
            createdAt: new Date(
              typeof task.updatedAt === 'string'
                ? task.updatedAt
                : (task.updatedAt?.seconds ?? Date.now() / 1000) * 1000
            ).toISOString(),
          });
        } else {
          initialMessages.push({
            sender: 'agent',
            message: '⏳ I am currently working on this task. I’ll update you once it’s ready.',
            createdAt: new Date().toISOString(),
          });
        }

        const chatRes = await fetch(`http://localhost:8000/tasks/${taskId}/chat`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (chatRes.ok) {
          const history = await chatRes.json();
          const historyMessages: Message[] = history.map((m: any) => ({
            sender: m.sender,
            message: m.message,
            createdAt: new Date(
              typeof m.createdAt === 'string'
                ? m.createdAt
                : (m.createdAt?.seconds ?? Date.now() / 1000) * 1000
            ).toISOString(),
          }));

          setMessages([...initialMessages, ...historyMessages]);
        } else {
          setMessages(initialMessages);
        }
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };

    loadChatHistory();
  }, [taskId]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMsg: Message = {
      sender: 'user',
      message: newMessage,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: newMessage,
          agentId,
          taskId,
        }),
      });

      const data = await res.json();

      const agentReply: Message = {
        sender: 'agent',
        message: data.reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, agentReply]);
      setNewMessage('');

      // Save both messages to backend for history
      await fetch(`/api/chat/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          messages: [userMsg, agentReply],
        }),
      });
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'agent',
          message: '❌ Agent failed to respond.',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-900 shadow-xl z-50 flex flex-col border-l border-gray-200 dark:border-gray-700">
      <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold">Agent Chat</h2>
        <button onClick={onClose}>
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`max-w-xs p-3 rounded-lg whitespace-pre-wrap break-words ${
              msg.sender === 'user'
                ? 'bg-blue-600 text-white ml-auto'
                : 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white'
            }`}
          >
            <p className="text-sm">{msg.message}</p>
            <p className="text-xs mt-1 text-gray-400 text-right">
              {new Date(msg.createdAt).toLocaleTimeString()}
            </p>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <Textarea
          placeholder="Write your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          rows={3}
        />
        <Button
          onClick={sendMessage}
          disabled={loading || !newMessage.trim()}
          className="mt-2 w-full"
        >
          {loading ? 'Thinking...' : 'Send'}
        </Button>
      </div>
    </div>
  );
}