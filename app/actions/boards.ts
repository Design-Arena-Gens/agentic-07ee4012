'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'

export async function createBoard(title: string) {
  const user = await requireUser()

  const board = await prisma.board.create({
    data: {
      title,
      ownerId: user.id,
    },
  })

  revalidatePath('/')
  return board
}

export async function getBoards() {
  const user = await requireUser()

  const boards = await prisma.board.findMany({
    where: {
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
    orderBy: { createdAt: 'desc' },
  })

  return boards
}

export async function getBoard(boardId: string) {
  const user = await requireUser()

  const board = await prisma.board.findFirst({
    where: {
      id: boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
    include: {
      lists: {
        orderBy: { position: 'asc' },
        include: {
          cards: {
            orderBy: { position: 'asc' },
          },
        },
      },
      members: {
        include: {
          user: true,
        },
      },
      owner: true,
    },
  })

  if (!board) {
    throw new Error('Board not found')
  }

  return board
}

export async function updateBoard(boardId: string, title: string) {
  const user = await requireUser()

  const board = await prisma.board.findFirst({
    where: {
      id: boardId,
      ownerId: user.id,
    },
  })

  if (!board) {
    throw new Error('Board not found or unauthorized')
  }

  const updatedBoard = await prisma.board.update({
    where: { id: boardId },
    data: { title },
  })

  revalidatePath(`/board/${boardId}`)
  return updatedBoard
}

export async function deleteBoard(boardId: string) {
  const user = await requireUser()

  const board = await prisma.board.findFirst({
    where: {
      id: boardId,
      ownerId: user.id,
    },
  })

  if (!board) {
    throw new Error('Board not found or unauthorized')
  }

  await prisma.board.delete({
    where: { id: boardId },
  })

  revalidatePath('/')
}
