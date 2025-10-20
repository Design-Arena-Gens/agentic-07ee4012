import { getBoards } from './actions/boards'
import { BoardList } from '@/components/BoardList'
import { CreateBoardButton } from '@/components/CreateBoardButton'
import { UserButton } from '@clerk/nextjs'

export default async function Home() {
  const boards = await getBoards()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">Tasky</h1>
          <UserButton afterSignOutUrl="/sign-in" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Your Boards</h2>
          <CreateBoardButton />
        </div>

        <BoardList boards={boards} />
      </main>
    </div>
  )
}
