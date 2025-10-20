'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireUser } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

export async function uploadAttachment(
  cardId: string,
  formData: FormData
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

  const file = formData.get('file') as File
  if (!file) {
    throw new Error('No file provided')
  }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  const uploadDir = join(process.cwd(), 'public', 'uploads')
  await mkdir(uploadDir, { recursive: true })

  const fileName = `${Date.now()}-${file.name}`
  const filePath = join(uploadDir, fileName)
  await writeFile(filePath, buffer)

  const attachment = await prisma.attachment.create({
    data: {
      cardId,
      fileName: file.name,
      fileUrl: `/uploads/${fileName}`,
    },
  })

  revalidatePath(`/board/${card.list.boardId}`)
  return attachment
}

export async function deleteAttachment(attachmentId: string) {
  const user = await requireUser()

  const attachment = await prisma.attachment.findFirst({
    where: { id: attachmentId },
    include: {
      card: {
        include: {
          list: {
            include: {
              board: true,
            },
          },
        },
      },
    },
  })

  if (!attachment) {
    throw new Error('Attachment not found')
  }

  const hasAccess = await prisma.board.findFirst({
    where: {
      id: attachment.card.list.boardId,
      OR: [
        { ownerId: user.id },
        { members: { some: { userId: user.id } } },
      ],
    },
  })

  if (!hasAccess) {
    throw new Error('Unauthorized')
  }

  await prisma.attachment.delete({
    where: { id: attachmentId },
  })

  revalidatePath(`/board/${attachment.card.list.boardId}`)
}
