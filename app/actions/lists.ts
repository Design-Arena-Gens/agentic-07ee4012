'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'

export async function createList(boardId: string, title: string) {
  const user = await requireUser()

  const board = await prisma.board.findFirst({
    where: {
      id: boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!board) {
    throw new Error('Board not found or unauthorized')
  }

  const maxPosition = await prisma.list.findFirst({
    where: { boardId },
    orderBy: { position: 'desc' },
    select: { position: true },
  })

  const list = await prisma.list.create({
    data: {
      title,
      boardId,
      position: (maxPosition?.position ?? -1) + 1,
    },
  })

  revalidatePath(`/board/${boardId}`)
  return list
}

export async function updateList(listId: string, title: string) {
  const user = await requireUser()

  const list = await prisma.list.findFirst({
    where: { id: listId },
    include: { board: true },
  })

  if (!list) {
    throw new Error('List not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  const updatedList = await prisma.list.update({
    where: { id: listId },
    data: { title },
  })

  revalidatePath(`/board/${list.boardId}`)
  return updatedList
}

export async function deleteList(listId: string) {
  const user = await requireUser()

  const list = await prisma.list.findFirst({
    where: { id: listId },
    include: { board: true },
  })

  if (!list) {
    throw new Error('List not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  await prisma.list.delete({
    where: { id: listId },
  })

  revalidatePath(`/board/${list.boardId}`)
}

export async function reorderLists(boardId: string, listIds: string[]) {
  const user = await requireUser()

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  await Promise.all(
    listIds.map((listId, index) =>
      prisma.list.update({
        where: { id: listId },
        data: { position: index },
      })
    )
  )

  revalidatePath(`/board/${boardId}`)
}
