'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { createList } from '@/app/actions/lists'
import { toast } from 'sonner'

interface CreateListButtonProps {
  boardId: string
}

export function CreateListButton({ boardId }: CreateListButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsLoading(true)
    try {
      await createList(boardId, title)
      toast.success('List created')
      setTitle('')
      setIsOpen(false)
    } catch (error) {
      toast.error('Failed to create list')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="bg-gray-100 hover:bg-gray-200 rounded-lg p-4 w-80 flex-shrink-0 flex items-center justify-center gap-2 text-gray-600 transition-colors"
      >
        <Plus className="w-5 h-5" />
        Add List
      </button>
    )
  }

  return (
    <div className="bg-gray-100 rounded-lg p-4 w-80 flex-shrink-0">
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="List title..."
          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          autoFocus
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isLoading || !title.trim()}
            className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Add'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsOpen(false)
              setTitle('')
            }}
            className="px-3 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
