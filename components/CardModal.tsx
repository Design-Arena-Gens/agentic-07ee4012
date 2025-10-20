'use client'

import { useEffect, useState } from 'react'
import { X, Calendar, Paperclip, Trash2, Upload } from 'lucide-react'
import { getCard, updateCard, deleteCard } from '@/app/actions/cards'
import { uploadAttachment, deleteAttachment } from '@/app/actions/attachments'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface CardModalProps {
  cardId: string
  onClose: () => void
}

interface Attachment {
  id: string
  fileName: string
  fileUrl: string
  uploadedAt: Date
}

interface CardData {
  id: string
  title: string
  description: string | null
  dueDate: Date | null
  attachments: Attachment[]
}

export function CardModal({ cardId, onClose }: CardModalProps) {
  const [card, setCard] = useState<CardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    loadCard()
  }, [cardId])

  const loadCard = async () => {
    try {
      const data = await getCard(cardId)
      setCard(data)
      setTitle(data.title)
      setDescription(data.description || '')
      setDueDate(data.dueDate ? new Date(data.dueDate).toISOString().split('T')[0] : '')
    } catch (error) {
      toast.error('Failed to load card')
      onClose()
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdate = async () => {
    try {
      await updateCard(cardId, {
        title: title.trim() || card?.title,
        description: description.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate) : null,
      })
      toast.success('Card updated')
      loadCard()
    } catch (error) {
      toast.error('Failed to update card')
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this card?')) return

    try {
      await deleteCard(cardId)
      toast.success('Card deleted')
      onClose()
    } catch (error) {
      toast.error('Failed to delete card')
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      await uploadAttachment(cardId, formData)
      toast.success('File uploaded')
      loadCard()
    } catch (error) {
      toast.error('Failed to upload file')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteAttachment = async (attachmentId: string) => {
    try {
      await deleteAttachment(attachmentId)
      toast.success('Attachment deleted')
      loadCard()
    } catch (error) {
      toast.error('Failed to delete attachment')
    }
  }

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    )
  }

  if (!card) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Card Details</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleUpdate}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={handleUpdate}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Add a description..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                onBlur={handleUpdate}
                className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Paperclip className="w-4 h-4" />
                Attachments
              </label>
              <div className="space-y-2">
                {card.attachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <a
                      href={attachment.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-indigo-600 hover:underline flex-1"
                    >
                      {attachment.fileName}
                    </a>
                    <button
                      onClick={() => handleDeleteAttachment(attachment.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded cursor-pointer hover:bg-gray-50 transition-colors">
                  <Upload className="w-4 h-4" />
                  <span className="text-sm">
                    {isUploading ? 'Uploading...' : 'Upload File'}
                  </span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="pt-4 border-t flex justify-between">
              <button
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Card
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
