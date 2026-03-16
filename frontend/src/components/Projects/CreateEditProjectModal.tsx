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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Project } from '../../types/projects'

type Props = {
  open: boolean
  onClose: () => void
  onSave: (project: Project) => void
  initialProject?: Project
}

export default function CreateEditProjectModal({
  open,
  onClose,
  onSave,
  initialProject,
}: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<'Planned' | 'In Progress' | 'Completed'>('Planned')
  const [dueDate, setDueDate] = useState<string>('')

  useEffect(() => {
    if (initialProject) {
      setTitle(initialProject.title)
      setDescription(initialProject.description)
      setStatus(initialProject.status)
      setDueDate(initialProject.dueDate || '')
    } else {
      setTitle('')
      setDescription('')
      setStatus('Planned')
      setDueDate('')
    }
  }, [initialProject])

  const handleSubmit = () => {
    const project: Project = {
      id: initialProject?.id || crypto.randomUUID(),
      title,
      description,
      status,
      dueDate,
    }
    onSave(project)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initialProject ? 'Edit Project' : 'Create Project'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Project Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Textarea
            placeholder="Project Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <Select value={status} onValueChange={(value) => setStatus(value as any)}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Planned">Planned</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleSubmit} className="w-full">
            {initialProject ? 'Update Project' : 'Create Project'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}