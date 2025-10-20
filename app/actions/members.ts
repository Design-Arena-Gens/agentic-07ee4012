'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'

export async function addBoardMember(boardId: string, email: string) {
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

  const memberUser = await prisma.user.findUnique({
    where: { email },
  })

  if (!memberUser) {
    throw new Error('User not found')
  }

  const existingMember = await prisma.boardMember.findUnique({
    where: {
      boardId_userId: {
        boardId,
        userId: memberUser.id,
      },
    },
  })

  if (existingMember) {
    throw new Error('User is already a member')
  }

  await prisma.boardMember.create({
    data: {
      boardId,
      userId: memberUser.id,
    },
  })

  revalidatePath(`/board/${boardId}`)
}

export async function removeBoardMember(boardId: string, userId: string) {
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

  await prisma.boardMember.delete({
    where: {
      boardId_userId: {
        boardId,
        userId,
      },
    },
  })

  revalidatePath(`/board/${boardId}`)
}
