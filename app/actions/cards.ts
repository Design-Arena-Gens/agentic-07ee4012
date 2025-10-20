'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'

export async function createCard(listId: string, title: string) {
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

  const maxPosition = await prisma.card.findFirst({
    where: { listId },
    orderBy: { position: 'desc' },
    select: { position: true },
  })

  const card = await prisma.card.create({
    data: {
      title,
      listId,
      position: (maxPosition?.position ?? -1) + 1,
    },
  })

  revalidatePath(`/board/${list.boardId}`)
  return card
}

export async function getCard(cardId: string) {
  const user = await requireUser()

  const card = await prisma.card.findFirst({
    where: { id: cardId },
    include: {
      list: {
        include: {
          board: true,
        },
      },
      attachments: {
        orderBy: { uploadedAt: 'desc' },
      },
    },
  })

  if (!card) {
    throw new Error('Card not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: card.list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  return card
}

export async function updateCard(
  cardId: string,
  data: {
    title?: string
    description?: string
    dueDate?: Date | null
  }
) {
  const user = await requireUser()

  const card = await prisma.card.findFirst({
    where: { id: cardId },
    include: {
      list: {
        include: {
          board: true,
        },
      },
    },
  })

  if (!card) {
    throw new Error('Card not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: card.list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  const updatedCard = await prisma.card.update({
    where: { id: cardId },
    data,
  })

  revalidatePath(`/board/${card.list.boardId}`)
  return updatedCard
}

export async function deleteCard(cardId: string) {
  const user = await requireUser()

  const card = await prisma.card.findFirst({
    where: { id: cardId },
    include: {
      list: {
        include: {
          board: true,
        },
      },
    },
  })

  if (!card) {
    throw new Error('Card not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: card.list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  await prisma.card.delete({
    where: { id: cardId },
  })

  revalidatePath(`/board/${card.list.boardId}`)
}

export async function moveCard(
  cardId: string,
  destinationListId: string,
  newPosition: number
) {
  const user = await requireUser()

  const card = await prisma.card.findFirst({
    where: { id: cardId },
    include: {
      list: {
        include: {
          board: true,
        },
      },
    },
  })

  if (!card) {
    throw new Error('Card not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: card.list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  await prisma.card.update({
    where: { id: cardId },
    data: {
      listId: destinationListId,
      position: newPosition,
    },
  })

  revalidatePath(`/board/${card.list.boardId}`)
}

export async function reorderCards(listId: string, cardIds: string[]) {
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

  await Promise.all(
    cardIds.map((cardId, index) =>
      prisma.card.update({
        where: { id: cardId },
        data: { position: index },
      })
    )
  )

  revalidatePath(`/board/${list.boardId}`)
}
