
import { ai } from '../services/api'
import { useState } from 'react'

import {
  BrainCircuit,
  Sparkles,
  Target,
  Clock,
  BookOpen,
  CheckCircle,
  Circle,
  Route,
  CalendarDays,
  RotateCcw,
  LoaderCircle,
  AlertCircle
} from 'lucide-react'

const careerGoals = [
  'AI/ML Engineer',
  'Python Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'Data Analyst'
]

function Roadmap() {

  const [goal, setGoal] = useState('AI/ML Engineer')
  const [level, setLevel] = useState('Beginner')
  const [studyTime, setStudyTime] = useState('2')

  const [roadmap, setRoadmap] = useState([])
  const [completed, setCompleted] = useState([])
  const [plan, setPlan] = useState(null)

  // Loading and error states
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Generate AI Roadmap
  const generateRoadmap = async (e) => {

    e.preventDefault()

    if (loading) return

    setLoading(true)
    setError('')

    try {

      const result = await ai('roadmap', goal, {
        level,
        dailyHours: Number(studyTime)
      })

      // Validate AI response
      if (
        !Array.isArray(result) ||
        result.length === 0 ||
        !result.every(
          (phase) =>
            phase &&
            Number.isInteger(phase.id) &&
            typeof phase.title === 'string' &&
            Number.isInteger(phase.duration) &&
            phase.duration > 0 &&
            Number.isInteger(phase.estimatedHours) &&
            phase.estimatedHours > 0
        )
      ) {
        throw new Error('Invalid roadmap response from AI.')
      }

      setRoadmap(result)
      setCompleted([])
      setPlan({ goal, level, studyTime })

    } catch (err) {

      console.error('Roadmap generation failed:', err)

      setError(
        err.message || 'Unable to generate roadmap. Please try again.'
      )

    } finally {

      setLoading(false)

    }
  }

  // Mark Phase as Completed
  const toggleCompleted = (id) => {

    setCompleted((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )

  }

  // Calculate Overall Progress
  const progress = roadmap.length
    ? Math.round((completed.length / roadmap.length) * 100)
    : 0

  // Calculate Total Days
  const totalDays = roadmap.reduce(
    (total, phase) => total + phase.duration,
    0
  )

  // Reset Roadmap
  const resetRoadmap = () => {

    setRoadmap([])
    setCompleted([])
    setPlan(null)
    setError('')

  }

  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          Learning Roadmap
        </h1>

        <p className="text-gray-500 mt-2">
          Create a personalized learning path based on your career goals.
        </p>

      </div>

      {/* Welcome Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-6 md:p-8 text-white">

        <div className="flex items-center gap-5">

          <div className="hidden sm:flex bg-white/20 p-4 rounded-2xl">
            <BrainCircuit size={48} />
          </div>

          <div>

            <h2 className="text-2xl md:text-3xl font-bold">
              Build Your Future with AI
            </h2>

            <p className="text-indigo-100 mt-2">
              Turn your career goals into a structured learning journey.
            </p>

          </div>

        </div>

      </section>

      {/* Roadmap Generator */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
            <Sparkles size={25} />
          </div>

          <div>

            <h2 className="text-xl font-bold text-gray-900">
              Roadmap Generator
            </h2>

            <p className="text-sm text-gray-500">
              Tell us about your learning goals.
            </p>

          </div>

        </div>

        <form
          onSubmit={generateRoadmap}
          className="space-y-6"
        >

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Career Goal */}

            <div>

              <label
                htmlFor="goal"
                className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3"
              >
                <Target size={18} />
                Career Goal
              </label>

              <select
                id="goal"
                value={goal}
                disabled={loading}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
              >

                {careerGoals.map((item) => (

                  <option key={item} value={item}>
                    {item}
                  </option>

                ))}

              </select>

            </div>

            {/* Skill Level */}

            <div>

              <label
                htmlFor="level"
                className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3"
              >
                <BookOpen size={18} />
                Current Skill Level
              </label>

              <select
                id="level"
                value={level}
                disabled={loading}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
              >

                <option value="Beginner">Beginner</option>

                <option value="Intermediate">Intermediate</option>

                <option value="Advanced">Advanced</option>

              </select>

            </div>

            {/* Daily Study Time */}

            <div>

              <label
                htmlFor="studyTime"
                className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3"
              >
                <Clock size={18} />
                Daily Study Time
              </label>

              <select
                id="studyTime"
                value={studyTime}
                disabled={loading}
                onChange={(e) => setStudyTime(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3.5 outline-none focus:ring-2 focus:ring-indigo-500"
              >

                <option value="1">1 Hour</option>

                <option value="2">2 Hours</option>

                <option value="3">3 Hours</option>

                <option value="4">4 Hours</option>

                <option value="5">5 Hours</option>

              </select>

            </div>

          </div>

          {/* Generate Button */}

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-3 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >

            {loading ? (

              <>

                <LoaderCircle
                  size={21}
                  className="animate-spin"
                />

                Generating Roadmap...

              </>

            ) : (

              <>

                <Sparkles size={21} />

                Generate Roadmap

              </>

            )}

          </button>

          {/* Loading Message */}

          {loading && (

            <p
              role="status"
              className="text-sm text-indigo-600 text-center animate-pulse"
            >
              AI is creating your personalized learning roadmap.
              Please wait...
            </p>

          )}

          {/* Error Message */}

          {error && (

            <div
              role="alert"
              className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-600 rounded-xl p-4"
            >

              <AlertCircle
                size={20}
                className="shrink-0"
              />

              <div>

                <p className="font-semibold">
                  Roadmap Generation Failed
                </p>

                <p className="text-sm mt-1">
                  {error}
                </p>

              </div>

            </div>

          )}

          <p className="text-xs text-gray-500 text-center">
            Powered by Anbitra AI
          </p>

        </form>

      </section>

      {/* Generated Roadmap */}

      {roadmap.length > 0 && plan && (

        <section className="space-y-6">

          {/* Roadmap Heading */}

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <h2 className="text-2xl font-bold text-gray-900">
                Your Learning Roadmap
              </h2>

              <p className="text-gray-500 mt-1">
                {plan.goal} · {plan.level} · {plan.studyTime} Hours/Day
              </p>

            </div>

            <button
              type="button"
              disabled={loading}
              onClick={resetRoadmap}
              className="flex items-center gap-2 border border-gray-200 bg-white px-4 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-gray-100 cursor-pointer disabled:opacity-50"
            >

              <RotateCcw size={17} />

              Reset Roadmap

            </button>

          </div>

          {/* Roadmap Statistics */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

            <div className="bg-white border border-gray-200 rounded-2xl p-5">

              <Route
                size={26}
                className="text-indigo-600 mb-3"
              />

              <h3 className="text-2xl font-bold">
                {roadmap.length}
              </h3>

              <p className="text-sm text-gray-500">
                Learning Phases
              </p>

            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5">

              <CalendarDays
                size={26}
                className="text-orange-500 mb-3"
              />

              <h3 className="text-2xl font-bold">
                {totalDays} Days
              </h3>

              <p className="text-sm text-gray-500">
                Estimated Duration
              </p>

            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-5">

              <CheckCircle
                size={26}
                className="text-green-600 mb-3"
              />

              <h3 className="text-2xl font-bold">
                {completed.length}/{roadmap.length}
              </h3>

              <p className="text-sm text-gray-500">
                Completed Phases
              </p>

            </div>

          </div>

          {/* Overall Progress */}

          <div className="bg-white border border-gray-200 rounded-2xl p-6">

            <div className="flex justify-between mb-4">

              <h3 className="font-semibold text-gray-900">
                Overall Progress
              </h3>

              <span className="font-bold text-indigo-600">
                {progress}%
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Overall roadmap progress"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full h-3 bg-gray-100 rounded-full overflow-hidden"
            >

              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />

            </div>

          </div>

          {/* Roadmap Timeline */}

          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">

            <h2 className="text-xl font-bold text-gray-900 mb-8">
              Your Learning Path
            </h2>

            <div className="space-y-6">

              {roadmap.map((phase, index) => {

                const isCompleted = completed.includes(phase.id)

                return (

                  <div
                    key={phase.id}
                    className="relative flex items-start gap-4 md:gap-6"
                  >

                    {/* Timeline Line */}

                    {index !== roadmap.length - 1 && (

                      <div className="absolute left-5 top-10 w-0.5 h-full bg-indigo-100" />

                    )}

                    {/* Phase Number */}

                    <div
                      className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : 'bg-indigo-100 text-indigo-600'
                      }`}
                    >

                      {isCompleted
                        ? <CheckCircle size={22} />
                        : phase.id}

                    </div>

                    {/* Phase Card */}

                    <div className="flex-1 border border-gray-200 rounded-xl p-5 hover:border-indigo-300 transition">

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <span className="text-xs font-semibold text-indigo-600">
                          PHASE {phase.id}
                        </span>

                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            isCompleted
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >

                          {isCompleted ? 'Completed' : 'Pending'}

                        </span>

                      </div>

                      <h3 className="text-lg font-bold text-gray-900 mt-3">
                        {phase.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-3">

                        <span className="flex items-center gap-2">

                          <CalendarDays size={16} />

                          {phase.duration} Days

                        </span>

                        <span className="flex items-center gap-2">

                          <Clock size={16} />

                          {phase.estimatedHours} Hours

                        </span>

                      </div>

                      <button
                        type="button"
                        aria-pressed={isCompleted}
                        onClick={() => toggleCompleted(phase.id)}
                        className={`mt-5 flex items-center gap-2 text-sm font-semibold cursor-pointer ${
                          isCompleted
                            ? 'text-green-600'
                            : 'text-indigo-600'
                        }`}
                      >

                        {isCompleted
                          ? <CheckCircle size={19} />
                          : <Circle size={19} />}

                        {isCompleted
                          ? 'Completed — Undo'
                          : 'Mark as Completed'}

                      </button>

                    </div>

                  </div>

                )

              })}

            </div>

          </div>

        </section>

      )}

      {/* Initial Empty State */}

      {roadmap.length === 0 && !loading && !error && (

        <div className="bg-white border border-dashed border-gray-300 rounded-2xl py-16 px-6 text-center">

          <Route
            size={60}
            className="text-indigo-300 mx-auto mb-5"
          />

          <h2 className="text-xl font-bold text-gray-900">
            Your roadmap is waiting
          </h2>

          <p className="text-gray-500 mt-3">
            Select your career goal and generate your learning roadmap.
          </p>

        </div>

      )}

    </div>

  )

}

export default Roadmap
