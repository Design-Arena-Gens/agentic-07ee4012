'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { LayoutDashboard } from 'lucide-react'

interface Board {
  id: string
  title: string
  createdAt: Date
}

interface BoardListProps {
  boards: Board[]
}

export function BoardList({ boards }: BoardListProps) {
  if (boards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-500">
        <LayoutDashboard className="w-16 h-16 mb-4 opacity-50" />
        <p className="text-lg">No boards yet. Create your first board to get started!</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {boards.map((board, index) => (
        <motion.div
          key={board.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <Link href={`/board/${board.id}`}>
            <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 cursor-pointer border-2 border-transparent hover:border-indigo-500">
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{board.title}</h3>
              <p className="text-sm text-gray-500">
                Created {new Date(board.createdAt).toLocaleDateString()}
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  )
}
