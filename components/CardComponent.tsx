'use client'

import { useState } from 'react'
import { Calendar, Paperclip } from 'lucide-react'
import { CardModal } from './CardModal'

interface Card {
  id: string
  title: string
  description: string | null
  position: number
  dueDate: Date | null
}

interface CardComponentProps {
  card: Card
}

export function CardComponent({ card }: CardComponentProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <div
        onClick={() => setIsModalOpen(true)}
        className="bg-white rounded-lg p-3 mb-2 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      >
        <h4 className="text-sm font-medium text-gray-800 mb-2">{card.title}</h4>
        {card.dueDate && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="w-3 h-3" />
            {new Date(card.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>

      {isModalOpen && (
        <CardModal
          cardId={card.id}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  )
}
