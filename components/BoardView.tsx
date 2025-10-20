'use client'

import { useState } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { ListComponent } from './ListComponent'
import { CreateListButton } from './CreateListButton'
import { moveCard, reorderCards } from '@/app/actions/cards'
import { reorderLists } from '@/app/actions/lists'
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

interface Board {
  id: string
  title: string
  lists: List[]
}

interface BoardViewProps {
  board: Board
}

export function BoardView({ board: initialBoard }: BoardViewProps) {
  const [board, setBoard] = useState(initialBoard)

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, type } = result

    if (!destination) return
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    if (type === 'list') {
      const newLists = Array.from(board.lists)
      const [removed] = newLists.splice(source.index, 1)
      newLists.splice(destination.index, 0, removed)

      setBoard({ ...board, lists: newLists })

      try {
        await reorderLists(
          board.id,
          newLists.map((list) => list.id)
        )
      } catch (error) {
        toast.error('Failed to reorder lists')
        setBoard(initialBoard)
      }
      return
    }

    if (type === 'card') {
      const sourceList = board.lists.find((list) => list.id === source.droppableId)
      const destList = board.lists.find((list) => list.id === destination.droppableId)

      if (!sourceList || !destList) return

      if (source.droppableId === destination.droppableId) {
        const newCards = Array.from(sourceList.cards)
        const [removed] = newCards.splice(source.index, 1)
        newCards.splice(destination.index, 0, removed)

        const newLists = board.lists.map((list) =>
          list.id === sourceList.id ? { ...list, cards: newCards } : list
        )

        setBoard({ ...board, lists: newLists })

        try {
          await reorderCards(
            sourceList.id,
            newCards.map((card) => card.id)
          )
        } catch (error) {
          toast.error('Failed to reorder cards')
          setBoard(initialBoard)
        }
      } else {
        const sourceCards = Array.from(sourceList.cards)
        const destCards = Array.from(destList.cards)
        const [removed] = sourceCards.splice(source.index, 1)
        destCards.splice(destination.index, 0, removed)

        const newLists = board.lists.map((list) => {
          if (list.id === sourceList.id) {
            return { ...list, cards: sourceCards }
          }
          if (list.id === destList.id) {
            return { ...list, cards: destCards }
          }
          return list
        })

        setBoard({ ...board, lists: newLists })

        try {
          await moveCard(removed.id, destList.id, destination.index)
        } catch (error) {
          toast.error('Failed to move card')
          setBoard(initialBoard)
        }
      }
    }
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="board" type="list" direction="horizontal">
        {(provided) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="flex gap-4 p-6 h-full"
          >
            {board.lists.map((list, index) => (
              <Draggable key={list.id} draggableId={list.id} index={index}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <ListComponent list={list} boardId={board.id} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
            <CreateListButton boardId={board.id} />
          </div>
        )}
      </Droppable>
    </DragDropContext>
  )
}
