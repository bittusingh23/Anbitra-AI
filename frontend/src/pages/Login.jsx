import { api, ai } from '../services/api'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined
} from 'lucide-react'

function Login() {

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault(); setMessage('Signing in…');
    try { const data=await api('/api/auth/login',{email,password});
      localStorage.removeItem('access_token'); sessionStorage.removeItem('access_token');
      (rememberMe?localStorage:sessionStorage).setItem('access_token',data.access_token);
      window.location.assign('/dashboard');
    } catch(error){setMessage(error.message)}
  }

  return (
    <div className="min-h-screen flex bg-white">

      {/* LEFT SECTION */}

      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white flex-col justify-between p-12">

        {/* Background Decoration */}

        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10"></div>

        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-white/10"></div>

        {/* Brand Logo */}

        <div className="relative flex items-center gap-3">
          <div className="bg-white/20 p-3 rounded-xl">
            <GraduationCap size={30} />
          </div>

          <span className="text-2xl font-bold">
            Anbitra AI
          </span>
        </div>

        {/* Main Content */}

        <div className="relative max-w-lg">

          <span className="inline-block bg-white/15 rounded-full px-4 py-2 text-sm mb-6">
            AI-Powered Learning Platform
          </span>

          <h1 className="text-5xl xl:text-6xl font-bold leading-tight">
            Your learning.
            <br />
            Your pace.
            <br />
            Your future.
          </h1>

          <p className="text-indigo-100 text-lg leading-relaxed mt-6">
            Experience personalized education powered by
            artificial intelligence. Learn smarter, build
            your skills and achieve your goals.
          </p>

          {/* Features */}

          <div className="mt-10 space-y-4">

            <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-xl p-4">
              <BrainCircuit size={28} />

              <div>
                <h3 className="font-semibold">
                  Personal AI Tutor
                </h3>
                <p className="text-sm text-indigo-100">
                  Get intelligent learning assistance.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-xl p-4">
              <BookOpen size={28} />

              <div>
                <h3 className="font-semibold">
                  Personalized Learning
                </h3>
                <p className="text-sm text-indigo-100">
                  Learn with your own study roadmap.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/10 border border-white/15 rounded-xl p-4">
              <ChartNoAxesCombined size={28} />

              <div>
                <h3 className="font-semibold">
                  Progress Analytics
                </h3>
                <p className="text-sm text-indigo-100">
                  Track and improve your performance.
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Left Footer */}

        <p className="relative text-sm text-indigo-200 mt-10">
          © {new Date().getFullYear()} Anbitra AI.
          All rights reserved.
        </p>

      </div>

      {/* RIGHT SECTION */}

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}

          <div className="lg:hidden flex items-center gap-2 mb-10 text-indigo-600">
            <GraduationCap size={32} />

            <span className="text-2xl font-bold">
              Anbitra AI
            </span>
          </div>

          {/* Heading */}

          <h1 className="text-4xl font-bold text-gray-900">
            Welcome back!
          </h1>

          <p className="text-gray-500 mt-3 mb-8">
            Sign in to continue your learning journey.
          </p>

          {/* Login Form */}

          <form onSubmit={handleSubmit} className="space-y-5">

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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  className="w-full border border-gray-300 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  required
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full border border-gray-300 rounded-xl py-3.5 pl-12 pr-12 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition"
                  required
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>

              </div>

            </div>

            {/* Remember Me and Forgot Password */}

            <div className="flex items-center justify-between flex-wrap gap-3">

              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600"
                />

                Remember me

              </label>

              <Link
  to="/forgot-password"
  className="text-sm font-semibold text-indigo-600 hover:underline"
>
  Forgot password?
</Link>

            </div>

            {/* Sign In Button */}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl py-3.5 transition cursor-pointer"
            >
              Sign In
              <ArrowRight size={19} />
            </button>

            {/* Status Message */}

            {message && (
              <p
                role="status"
                className="text-sm text-indigo-700 bg-indigo-50 rounded-lg p-3"
              >
                {message}
              </p>
            )}

          </form>

          {/* Divider */}

          <div className="flex items-center gap-4 my-8">

            <div className="flex-1 h-px bg-gray-200"></div>

            <span className="text-sm text-gray-400">
              New to Anbitra AI?
            </span>

            <div className="flex-1 h-px bg-gray-200"></div>

          </div>

          {/* Create Account */}
          <p className="text-center text-sm text-gray-500 mt-8">
  Don't have an account?

  <Link
    to="/register"
    className="text-indigo-600 font-semibold ml-2 hover:underline"
  >
    Create Account
  </Link>
</p>
          

          {/* Footer */}

          <p className="text-center text-xs text-gray-400 mt-10">
            Learn smarter. Grow faster. Achieve more.
          </p>

        </div>

      </div>

    </div>
  )
}

export default Login
