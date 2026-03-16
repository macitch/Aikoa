'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Pencil, Trash2 } from 'lucide-react'
import { Project } from '../../types/projects'
import { format } from 'date-fns'

type Props = {
  project: Project
  onEdit?: (project: Project) => void
  onDelete?: (projectId: string) => void
}

export default function ProjectCard({ project, onEdit, onDelete }: Props) {
  return (
    <Card className="w-full shadow-sm hover:shadow-md transition duration-200">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold">{project.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{project.description}</p>

            {project.dueDate && (
              <p className="text-xs text-muted-foreground mt-2">
                Due: {format(new Date(project.dueDate), 'dd MMM yyyy')}
              </p>
            )}

            {project.status && (
              <Badge className="mt-2 bg-blue-600 text-white">
                {project.status}
              </Badge>
            )}
          </div>

          <div className="flex gap-2">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(project)}
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(project.id)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}