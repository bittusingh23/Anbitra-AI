
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { X } from 'lucide-react'

import Sidebar from '../components/Siderbar.jsx'
import Navbar from '../components/Navbar.jsx'

function DashboardLayout() {

  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (

    <div className="min-h-screen bg-gray-50 flex">

      {/* Desktop Sidebar */}

      <div className="hidden lg:block fixed left-0 top-0 h-screen z-40">

        <Sidebar />

      </div>


      {/* Mobile Sidebar */}

      {sidebarOpen && (

        <div className="fixed inset-0 z-50 lg:hidden">

          {/* Background Overlay */}

          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Sidebar Drawer */}

          <div className="absolute left-0 top-0 h-full bg-white shadow-xl">

            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 text-gray-500 hover:text-red-500 cursor-pointer z-10"
            >
              <X size={22} />
            </button>

            <div onClick={(e) => {
              if (e.target.closest('a')) {
                setSidebarOpen(false)
              }
            }}>
              <Sidebar />
            </div>

          </div>

        </div>

      )}


      {/* Main Content */}

      <div className="flex-1 min-w-0 lg:ml-64">

        {/* Navbar */}

        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />


        {/* Dynamic Page Content */}

        <main className="p-4 md:p-6 lg:p-8">

          <Outlet />

        </main>

      </div>

    </div>

  )
}

export default DashboardLayout
