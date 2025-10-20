'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { createCard } from '@/app/actions/cards'
import { toast } from 'sonner'

interface CreateCardButtonProps {
  listId: string
}

export function CreateCardButton({ listId }: CreateCardButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsLoading(true)
    try {
      await createCard(listId, title)
      toast.success('Card created')
      setTitle('')
      setIsOpen(false)
    } catch (error) {
      toast.error('Failed to create card')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full mt-2 p-2 text-left text-gray-600 hover:bg-gray-200 rounded flex items-center gap-2 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Card
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-2 space-y-2">
      <textarea
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Card title..."
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        rows={3}
        autoFocus
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isLoading || !title.trim()}
          className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
        >
          {isLoading ? 'Adding...' : 'Add'}
        </button>
        <button
          type="button"
          onClick={() => {
            setIsOpen(false)
            setTitle('')
          }}
          className="px-3 py-1 text-gray-600 hover:text-gray-800 text-sm"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
