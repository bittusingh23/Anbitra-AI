import { api, ai } from '../services/api'

import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  GraduationCap,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle
} from 'lucide-react'

function Register() {

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    try { await api('/api/auth/register',{full_name:fullName,email,password}); window.location.assign('/login'); } catch(error){setMessage(error.message)}
  }

  return (

    <div className="min-h-screen flex bg-white">

      {/* Left Section */}

      <div className="hidden lg:flex lg:w-1/2 bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white flex-col justify-center px-16 py-12">

        {/* Logo */}

        <div className="flex items-center gap-3 mb-16">

          <div className="bg-white/20 p-3 rounded-xl">
            <GraduationCap size={32} />
          </div>

          <h1 className="text-3xl font-bold">
            Anbitra AI
          </h1>

        </div>

        <h2 className="text-5xl font-bold leading-tight mb-6">
          Start Your Personalized Learning Journey.
        </h2>

        <p className="text-indigo-100 text-lg leading-relaxed mb-10">
          Learn smarter with AI-powered tools, personalized
          roadmaps, interactive courses and intelligent
          learning assistance.
        </p>

        {/* Features */}

        <div className="space-y-5">

          {[
            'Personalized AI Learning Roadmaps',
            '24/7 Intelligent AI Tutor',
            'AI-powered Flashcards and Notes',
            'Track Your Learning Progress',
            'Learn at Your Own Pace'
          ].map((feature) => (

            <div
              key={feature}
              className="flex items-center gap-3"
            >
              <CheckCircle
                size={22}
                className="text-green-300 shrink-0"
              />

              <span className="text-indigo-50">
                {feature}
              </span>

            </div>

          ))}

        </div>

        <p className="text-indigo-200 text-sm mt-16">
          © {new Date().getFullYear()} Anbitra AI.
          All rights reserved.
        </p>

      </div>


      {/* Right Section */}

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-10">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}

          <div className="flex lg:hidden items-center gap-3 mb-8">

            <div className="bg-indigo-600 text-white p-2.5 rounded-xl">
              <GraduationCap size={26} />
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              Anbitra AI
            </h1>

          </div>

          {/* Heading */}

          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Create your account
          </h2>

          <p className="text-gray-500 mb-8">
            Join Anbitra AI and start learning smarter.
          </p>


          {/* Registration Form */}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full Name */}

            <div>

              <label
                htmlFor="fullName"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Full Name
              </label>

              <div className="relative">

                <User
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                  className="w-full border border-gray-300 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />

              </div>

            </div>


            {/* Email */}

            <div>

              <label
                htmlFor="email"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                  className="w-full border border-gray-300 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />

              </div>

            </div>


            {/* Password */}

            <div>

              <label
                htmlFor="password"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="w-full border border-gray-300 rounded-xl py-3.5 pl-12 pr-12 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                >

                  {showPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />
                  }

                </button>

              </div>

              <p className="text-xs text-gray-500 mt-2">
                Password must contain at least 8 characters.
              </p>

            </div>


            {/* Confirm Password */}

            <div>

              <label
                htmlFor="confirmPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Confirm Password
              </label>

              <div className="relative">

                <LockKeyhole
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="w-full border border-gray-300 rounded-xl py-3.5 pl-12 pr-12 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />

                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                >

                  {showConfirmPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />
                  }

                </button>

              </div>

            </div>


            {/* Create Account Button */}

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Create Account
              <ArrowRight size={20} />
            </button>


            {/* Status Message */}

            {message && (

              <div
                role="status"
                className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm rounded-xl p-3"
              >
                {message}
              </div>

            )}

          </form>


          {/* Login Navigation */}

          <p className="text-center text-sm text-gray-500 mt-8">

            Already have an account?

            <Link
              to="/login"
              className="text-indigo-600 font-semibold ml-2 hover:underline cursor-pointer"
            >
              Sign In
            </Link>

          </p>

        </div>

      </div>

    </div>

  )
}

export default Register
