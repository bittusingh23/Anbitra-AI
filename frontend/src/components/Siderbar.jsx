import { logout } from '../services/api'

import { NavLink } from 'react-router-dom'

import {
  LayoutDashboard,
  BookOpen,
  Route,
  Bot,
  Layers,
  NotebookPen,
  ClipboardCheck,
  FileText,
  ChartNoAxesCombined,
  Settings,
  User,
  LogOut
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'My Courses', icon: BookOpen, path: '/courses' },
  { name: 'Learning Roadmap', icon: Route, path: '/roadmap' },
  { name: 'AI Tutor', icon: Bot, path: '/ai-tutor' },
  { name: 'Flashcards', icon: Layers, path: '/flashcards' },
  { name: 'AI Notes', icon: NotebookPen, path: '/notes' },
  { name: 'Quizzes', icon: ClipboardCheck, path: '/quizzes' },
  { name: 'PDF Assistant', icon: FileText, path: '/pdf-assistant' },
  { name: 'Analytics', icon: ChartNoAxesCombined, path: '/analytics' }
]

const accountItems = [
  { name: 'My Profile', icon: User, path: '/profile' },
  { name: 'Settings', icon: Settings, path: '/settings' }
]

function Sidebar() {

  const renderMenuItem = ({ name, icon: Icon, path }) => (
    <NavLink
      key={path}
      to={path}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl
        text-sm font-medium transition-colors
        ${
          isActive
            ? 'bg-indigo-50 text-indigo-600'
            : 'text-gray-600 hover:bg-gray-100'
        }`
      }
    >
      <Icon size={20} />
      <span>{name}</span>
    </NavLink>
  )

  return (
    <aside className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">

     {/* Brand Logo */}

<div className="px-4 py-6">
  <img
    src="/anbitra-logo.png"
    alt="Anbitra AI"
    className="w-full h-auto rounded-xl object-contain"
  />
</div>

      {/* Navigation */}

      <nav className="flex-1 overflow-y-auto px-4">

        <p className="text-xs font-semibold text-gray-400 px-4 mb-3">
          MAIN MENU
        </p>

        <div className="space-y-1">
          {menuItems.map(renderMenuItem)}
        </div>

        <p className="text-xs font-semibold text-gray-400 px-4 mt-8 mb-3">
          ACCOUNT
        </p>

        <div className="space-y-1">
          {accountItems.map(renderMenuItem)}
        </div>

      </nav>

      {/* Logout */}

      <div className="border-t border-gray-200 p-4">

        <NavLink
          to="/login" onClick={logout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50"
        >
          <LogOut size={20} />
          Logout
        </NavLink>

      </div>

    </aside>
  )
}

export default Sidebar
