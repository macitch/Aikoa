'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PlusCircle } from 'lucide-react'
import ProjectCard from '../../../components/Projects/ProjectCard'
import CreateEditProjectModal from '../../../components/Projects/CreateEditProjectModal'
import { Project } from '../../../types/projects'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>(undefined)

  const handleSave = (project: Project) => {
    setProjects((prev) => {
      const index = prev.findIndex((p) => p.id === project.id)
      if (index >= 0) {
        const updated = [...prev]
        updated[index] = project
        return updated
      }
      return [...prev, project]
    })
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setModalOpen(true)
  }

  const handleDelete = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Projects</h1>
        <Button onClick={() => { setEditingProject(undefined); setModalOpen(true); }}>
          <PlusCircle className="mr-2 h-5 w-5" />
          New Project
        </Button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <CreateEditProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        initialProject={editingProject}
      />
    </div>
  )
}