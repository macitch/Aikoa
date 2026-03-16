'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import { TaskModel } from '../../models/TaskModel'
import { TASK_STATUSES } from '../../types/tasks'
import { Agent } from '../../types/agents'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (task: TaskModel) => void
  initialTask?: TaskModel
}

export default function CreateEditTaskModal({
  open,
  onClose,
  onSave,
  initialTask,
}: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskModel['status']>('Scheduled')
  const [dueDate, setDueDate] = useState('')
  const [agentId, setAgentId] = useState('')
  const [projectId, setProjectId] = useState('')
  const [agents, setAgents] = useState<Agent[]>([])
  const [authError, setAuthError] = useState(false)

  // Fetch available agents on modal open
  useEffect(() => {
    const fetchAgents = async () => {
      const token = localStorage.getItem('access_token')
      if (!token) {
        setAuthError(true)
        return
      }

      try {
        const res = await fetch('http://localhost:8000/agents/', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        if (res.status === 401) {
          setAuthError(true)
          return
        }
        if (!res.ok) throw new Error('Failed to fetch agents')
        const data = await res.json()
        setAgents(data)
      } catch (err) {
        console.error('Error fetching agents:', err)
      }
    }

    if (open) fetchAgents()
  }, [open])

  // Reset form values on open
  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title)
      setDescription(initialTask.description || '')
      setStatus(initialTask.status || 'Scheduled')
      setDueDate(
        initialTask.dueDate
          ? new Date(initialTask.dueDate).toISOString().slice(0, 16)
          : ''
      )
      setAgentId(initialTask.agentId || '')
      setProjectId(initialTask.projectId || '')
    } else {
      setTitle('')
      setDescription('')
      setStatus('Scheduled')

      // Set dueDate to 5 minutes from now in local time format
      const nowPlus5Min = new Date(Date.now() + 5 * 60 * 1000)
      const local = new Date(nowPlus5Min.getTime() - nowPlus5Min.getTimezoneOffset() * 60000)
      setDueDate(local.toISOString().slice(0, 16))

      setAgentId('')
      setProjectId('')
    }
  }, [initialTask])

  // Submit task to API
  const handleSubmit = async () => {
    const token = localStorage.getItem('access_token')
    if (!token) return

    const taskData: Record<string, any> = {
      title,
      description,
      status,
      ...(dueDate && { dueDate: new Date(dueDate).toISOString() }), // convert to UTC
      ...(agentId && { agentId }),
      ...(projectId && { projectId }),
    }

    try {
      const url = initialTask
        ? `http://localhost:8000/tasks/${initialTask.id}`
        : 'http://localhost:8000/tasks/'
      const method = initialTask ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(taskData),
      })

      if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}))
        console.error('🔴 Validation Error:', JSON.stringify(errorBody, null, 2))
        throw new Error('Failed to save task')
      }

      const savedTask = await res.json()
      onSave(savedTask)
      onClose()
    } catch (err) {
      console.error('Error saving task:', err)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent aria-describedby="task-form-description">
        <DialogHeader>
          <DialogTitle>{initialTask ? 'Edit Task' : 'Create Task'}</DialogTitle>
        </DialogHeader>

        <p id="task-form-description" className="sr-only">
          Fill out the form to create or edit a task. All fields marked optional may be left blank.
        </p>

        {authError ? (
          <p className="text-red-500 text-sm">Authorization error. Please log in again.</p>
        ) : (
          <div className="space-y-4">
            <Input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <Textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <Input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <Select value={status} onValueChange={(value) => setStatus(value as TaskModel['status'])}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                {TASK_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s === 'In Progress' ? `${s} (Run Immediately)` : s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={agentId} onValueChange={(value) => setAgentId(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Assign an agent" />
              </SelectTrigger>
              <SelectContent>
                {agents.map((agent) => (
                  <SelectItem key={agent.id} value={agent.id}>
                    {agent.name} ({agent.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="Project ID (optional)"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            />

            <Button onClick={handleSubmit} className="w-full">
              {initialTask ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}