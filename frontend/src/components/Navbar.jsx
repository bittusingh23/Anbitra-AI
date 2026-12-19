import { logout } from '../services/api'

import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut
} from 'lucide-react'

function Navbar({ onMenuClick }) {

  const [search, setSearch] = useState('')
  const [showProfile, setShowProfile] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  return (

    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 md:px-8 py-4">

      <div className="flex items-center justify-between gap-4">

        {/* Left Section */}

        <div className="flex items-center gap-4 flex-1">

          {/* Mobile Menu */}

          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onMenuClick}
            className="lg:hidden text-gray-600 cursor-pointer"
          >
            <Menu size={25} />
          </button>

          {/* Search Bar */}

          <div className="relative w-full max-w-md">

            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              placeholder="Search courses, topics..."
              aria-label="Search courses and topics"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />

          </div>

        </div>


        {/* Right Section */}

        <div className="flex items-center gap-4 md:gap-6">

          {/* Notifications */}

          <div className="relative">

            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={showNotifications}
              onClick={() => {
                setShowNotifications(!showNotifications)
                setShowProfile(false)
              }}
              className="relative text-gray-600 hover:text-indigo-600 cursor-pointer"
            >

              <Bell size={23} />

            </button>

            {showNotifications && (

              <div className="absolute right-0 top-12 w-64 bg-white border border-gray-200 rounded-xl shadow-lg p-4">

                <h3 className="font-semibold text-gray-900 mb-3">
                  Notifications
                </h3>

                <p className="text-sm text-gray-500">
                  No new notifications.
                </p>

              </div>

            )}

          </div>


          {/* Profile Section */}

          <div className="relative">

            <button
              type="button"
              aria-expanded={showProfile}
              onClick={() => {
                setShowProfile(!showProfile)
                setShowNotifications(false)
              }}
              className="flex items-center gap-3 cursor-pointer"
            >

              {/* Profile Avatar */}

              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold shrink-0">
                BK
              </div>

              {/* Student Information */}

              <div className="hidden md:block text-left">

                <p className="text-sm font-semibold text-gray-900">
                  Bittu Kumar
                </p>

                <p className="text-xs text-gray-500">
                  Student
                </p>

              </div>

              <ChevronDown
                size={17}
                className="text-gray-500 hidden md:block"
              />

            </button>


            {/* Profile Dropdown */}

            {showProfile && (

              <div className="absolute right-0 top-14 w-52 bg-white border border-gray-200 rounded-xl shadow-lg p-2">

                <Link
                  to="/profile"
                  className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 rounded-lg"
                >
                  <User size={18} />
                  My Profile
                </Link>

                <Link
                  to="/settings"
                  className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-indigo-50 rounded-lg"
                >
                  <Settings size={18} />
                  Settings
                </Link>

                <hr className="my-2 border-gray-200" />

                <Link
                  to="/login" onClick={logout}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-lg"
                >
                  <LogOut size={18} />
                  Logout
                </Link>

              </div>

            )}

          </div>

        </div>

      </div>

    </header>

  )
}

export default Navbar
