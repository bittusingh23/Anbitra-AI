
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'

import Dashboard from './pages/Dashboard'
import Courses from './pages/Courses'
import Roadmap from './pages/Roadmap'
import AITutor from './pages/AITutor'
import Flashcards from './pages/Flashcards'
import Notes from './pages/Notes'
import Quizzes from './pages/Quizzes'
import PDFAssistant from './pages/PDFAssistant'
import Analytics from './pages/Analytics'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

import DashboardLayout from './layouts/DashboardLayout'


function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* Public Routes */}

        <Route path="/" element={<Landing />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />


        {/* Protected Routes */}

        <Route
          element={
            (
              sessionStorage.getItem('access_token') ||
              localStorage.getItem('access_token')
            )
              ? <DashboardLayout />
              : <Navigate to="/login" replace />
          }
        >

          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/courses" element={<Courses />} />

          <Route path="/roadmap" element={<Roadmap />} />

          <Route path="/ai-tutor" element={<AITutor />} />

          <Route path="/flashcards" element={<Flashcards />} />

          <Route path="/notes" element={<Notes />} />

          <Route path="/quizzes" element={<Quizzes />} />

          <Route path="/pdf-assistant" element={<PDFAssistant />} />

          <Route path="/analytics" element={<Analytics />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/settings" element={<Settings />} />

        </Route>

      </Routes>

    </BrowserRouter>

  )
}

export default App
