'use client'

import { useState } from 'react'
import { Droppable, Draggable } from '@hello-pangea/dnd'
import { CardComponent } from './CardComponent'
import { CreateCardButton } from './CreateCardButton'
import { MoreVertical, Trash2, Edit2 } from 'lucide-react'
import { deleteList, updateList } from '@/app/actions/lists'
import { toast } from 'sonner'

interface Card {
  id: string
  title: string
  description: string | null
  position: number
  dueDate: Date | null
}

interface List {
  id: string
  title: string
  position: number
  cards: Card[]
}

interface ListComponentProps {
  list: List
  boardId: string
}

export function ListComponent({ list, boardId }: ListComponentProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(list.title)
  const [showMenu, setShowMenu] = useState(false)

  const handleUpdateTitle = async () => {
    if (!title.trim() || title === list.title) {
      setIsEditing(false)
      setTitle(list.title)
      return
    }

    try {
      await updateList(list.id, title)
      toast.success('List updated')
      setIsEditing(false)
    } catch (error) {
      toast.error('Failed to update list')
      setTitle(list.title)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this list?')) return

    try {
      await deleteList(list.id)
      toast.success('List deleted')
    } catch (error) {
      toast.error('Failed to delete list')
    }
  }

  return (
    <div className="bg-gray-100 rounded-lg p-4 w-80 flex-shrink-0">
      <div className="flex items-center justify-between mb-4">
        {isEditing ? (
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleUpdateTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleUpdateTitle()
              if (e.key === 'Escape') {
                setIsEditing(false)
                setTitle(list.title)
              }
            }}
            className="flex-1 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
            autoFocus
          />
        ) : (
          <h3 className="font-semibold text-gray-800 flex-1">{list.title}</h3>
        )}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1 hover:bg-gray-200 rounded"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-1 bg-white rounded-lg shadow-lg py-1 z-10 w-40">
              <button
                onClick={() => {
                  setIsEditing(true)
                  setShowMenu(false)
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
              >
                <Edit2 className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => {
                  handleDelete()
                  setShowMenu(false)
                }}
                className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <Droppable droppableId={list.id} type="card">
        {(provided, snapshot) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className={`min-h-[100px] ${
              snapshot.isDraggingOver ? 'bg-gray-200' : ''
            } rounded transition-colors`}
          >
            {list.cards.map((card, index) => (
              <Draggable key={card.id} draggableId={card.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={snapshot.isDragging ? 'opacity-50' : ''}
                  >
                    <CardComponent card={card} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <CreateCardButton listId={list.id} />
    </div>
  )
}
