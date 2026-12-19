
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2
} from 'lucide-react'

import { api } from '../services/api'

function ForgotPassword() {

  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [countdown, setCountdown] = useState(0)

  // Resend OTP countdown
  useEffect(() => {
    if (countdown <= 0) return

    const timer = setTimeout(() => {
      setCountdown(previous => previous - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown])


  // Send OTP
  const sendOTP = async (e) => {

    e?.preventDefault()

    if (loading || countdown > 0) return

    setError('')
    setMessage('')
    setLoading(true)

    try {

      await api('/api/auth/forgot-password', {
        email: email.trim().toLowerCase()
      })

      setOtp('')
      setStep(2)
      setCountdown(60)

      setMessage(
        'If your account exists, an OTP has been sent to your email.'
      )

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }
  }


  // Reset Password
  const handleResetPassword = async (e) => {

    e.preventDefault()

    if (loading) return

    setError('')
    setMessage('')

    if (!/^[0-9]{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {

      await api('/api/auth/reset-password', {
        email: email.trim().toLowerCase(),
        otp: otp,
        new_password: password
      })

      setPassword('')
      setConfirmPassword('')
      setOtp('')
      setStep(3)

    } catch (err) {

      setError(err.message)

    } finally {

      setLoading(false)

    }
  }


  const inputClass = `
    w-full border border-gray-300
    dark:border-gray-700
    dark:bg-gray-800
    dark:text-white
    rounded-xl py-3.5 px-4
    outline-none focus:border-indigo-600
    focus:ring-2 focus:ring-indigo-100
    transition
  `

  const buttonClass = `
    w-full flex items-center justify-center gap-2
    bg-indigo-600 hover:bg-indigo-700
    text-white font-semibold rounded-xl py-3.5
    transition cursor-pointer
    disabled:opacity-50 disabled:cursor-not-allowed
  `


  return (

    <div className="min-h-screen flex bg-white dark:bg-gray-950">

      {/* LEFT SECTION */}

      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-linear-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white flex-col justify-between p-12">

        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10" />

        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-white/10" />

        <div className="relative flex items-center gap-3">

          <div className="bg-white/20 p-3 rounded-xl">
            <GraduationCap size={30} />
          </div>

          <span className="text-2xl font-bold">
            Anbitra AI
          </span>

        </div>

        <div className="relative max-w-lg">

          <div className="bg-white/15 rounded-2xl p-5 w-fit mb-8">
            <ShieldCheck size={64} />
          </div>

          <h1 className="text-5xl font-bold leading-tight">
            Secure your account.
            <br />
            Continue learning.
          </h1>

          <p className="text-indigo-100 text-lg mt-6 leading-relaxed">
            Recover your Anbitra AI account securely
            using email verification and a one-time password.
          </p>

          <div className="mt-10 space-y-4">

            <div className="flex items-center gap-4 bg-white/10 rounded-xl p-4">
              <Mail size={26} />
              Email Verification
            </div>

            <div className="flex items-center gap-4 bg-white/10 rounded-xl p-4">
              <ShieldCheck size={26} />
              Secure OTP Authentication
            </div>

            <div className="flex items-center gap-4 bg-white/10 rounded-xl p-4">
              <LockKeyhole size={26} />
              Protected Password Reset
            </div>

          </div>

        </div>

        <p className="relative text-sm text-indigo-200">
          © {new Date().getFullYear()} Anbitra AI.
          All rights reserved.
        </p>

      </div>


      {/* RIGHT SECTION */}

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-md">

          <div className="lg:hidden flex items-center gap-2 mb-10 text-indigo-600">

            <GraduationCap size={32} />

            <span className="text-2xl font-bold">
              Anbitra AI
            </span>

          </div>


          {/* STEP 1: EMAIL */}

          {step === 1 && (

            <>

              <div className="bg-indigo-100 text-indigo-600 p-4 rounded-2xl w-fit mb-6">
                <Mail size={32} />
              </div>

              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Forgot Password?
              </h1>

              <p className="text-gray-500 mt-3 mb-8">
                Enter your registered email address
                to receive a verification code.
              </p>

              <form onSubmit={sendOTP} className="space-y-5">

                <label htmlFor="reset-email" className="block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Email Address
                </label>

                <input
                  id="reset-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter registered email"
                  autoComplete="email"
                  className={inputClass}
                  required
                />

                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                >

                  {loading ? (
                    <>
                      <LoaderCircle className="animate-spin" size={20} />
                      Sending OTP...
                    </>
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight size={20} />
                    </>
                  )}

                </button>

              </form>

            </>

          )}


          {/* STEP 2: OTP AND NEW PASSWORD */}

          {step === 2 && (

            <>

              <div className="bg-indigo-100 text-indigo-600 p-4 rounded-2xl w-fit mb-6">
                <ShieldCheck size={32} />
              </div>

              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Reset Password
              </h1>

              <p className="text-gray-500 mt-3 mb-6">
                Enter the OTP sent to
                <strong className="block break-all text-indigo-600">
                  {email}
                </strong>
              </p>

              <form
                onSubmit={handleResetPassword}
                className="space-y-5"
              >

                <div>

                  <label htmlFor="reset-otp" className="block text-sm font-semibold mb-2 dark:text-white">
                    Verification Code
                  </label>

                  <input
                    id="reset-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={otp}
                    onChange={e =>
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="000000"
                    className={`${inputClass} text-center text-2xl tracking-[0.5em] font-bold`}
                    required
                  />

                  <p className="text-xs text-gray-500 mt-2">
                    OTP expires after 5 minutes.
                  </p>

                </div>


                <div>

                  <label htmlFor="new-password" className="block text-sm font-semibold mb-2 dark:text-white">
                    New Password
                  </label>

                  <div className="relative">

                    <input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      className={`${inputClass} pr-12`}
                      required
                    />

                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>

                  </div>

                </div>


                <div>

                  <label htmlFor="confirm-password" className="block text-sm font-semibold mb-2 dark:text-white">
                    Confirm Password
                  </label>

                  <input
                    id="confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    className={inputClass}
                    required
                  />

                </div>


                <button
                  type="submit"
                  disabled={loading}
                  className={buttonClass}
                >

                  {loading ? (
                    <>
                      <LoaderCircle className="animate-spin" size={20} />
                      Resetting Password...
                    </>
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight size={20} />
                    </>
                  )}

                </button>

              </form>


              {/* RESEND OTP */}

              <div className="text-center mt-5">

                <button
                  type="button"
                  onClick={sendOTP}
                  disabled={countdown > 0 || loading}
                  className="text-sm font-semibold text-indigo-600 disabled:text-gray-400"
                >

                  {countdown > 0
                    ? `Resend OTP in ${countdown}s`
                    : 'Resend OTP'}

                </button>

              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setStep(1)
                  setOtp('')
                  setPassword('')
                  setConfirmPassword('')
                  setError('')
                  setMessage('')
                  setCountdown(0)
                }}
                className="block mx-auto mt-3 text-sm text-gray-500 hover:text-indigo-600"
              >
                Change email address
              </button>

            </>

          )}


          {/* STEP 3: SUCCESS */}

          {step === 3 && (

            <div className="text-center">

              <div className="bg-green-100 text-green-600 rounded-full p-6 w-fit mx-auto mb-6">
                <CheckCircle2 size={60} />
              </div>

              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Password Reset Successful!
              </h1>

              <p className="text-gray-500 mt-4 mb-8">
                Your password has been updated.
                You can now sign in with your new password.
              </p>

              <Link to="/login" className={buttonClass}>
                Sign In
                <ArrowRight size={20} />
              </Link>

            </div>

          )}


          {/* ERROR MESSAGE */}

          {error && (

            <div role="alert" className="mt-5 bg-red-50 text-red-600 border border-red-200 rounded-xl p-4 text-sm">
              {error}
            </div>

          )}


          {/* SUCCESS MESSAGE */}

          {message && (

            <div role="status" className="mt-5 bg-indigo-50 text-indigo-700 rounded-xl p-4 text-sm">
              {message}
            </div>

          )}


          {/* BACK TO LOGIN */}

          {step !== 3 && (

            <Link
              to="/login"
              className="flex items-center justify-center gap-2 text-sm text-indigo-600 font-semibold mt-8"
            >
              <ArrowLeft size={18} />
              Back to Login
            </Link>

          )}

        </div>

      </div>

    </div>

  )
}

export default ForgotPassword
