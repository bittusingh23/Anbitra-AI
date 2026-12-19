import { api, ai } from '../services/api'
import { useEffect, useState } from 'react'
import AIContent from '../components/AIContent'
import './Courses.css'

import {
  Search,
  Code2,
  BrainCircuit,
  Server,
  Database,
  BookOpen,
  ArrowRight,
  CircleCheck,
  Clock,
  Layers,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Loader2,
  Lock
} from 'lucide-react'


// Course Catalog

const catalog = [
  {
    id: 1,
    title: 'Python Programming',
    category: 'Programming',
    description: 'Master Python fundamentals and object-oriented programming.',
    lessons: 20,
    icon: Code2,
    color: 'text-indigo-600',
    background: 'bg-indigo-100'
  },
  {
    id: 2,
    title: 'Machine Learning',
    category: 'Artificial Intelligence',
    description: 'Understand machine learning algorithms and predictive models.',
    lessons: 20,
    icon: BrainCircuit,
    color: 'text-green-600',
    background: 'bg-green-100'
  },
  {
    id: 3,
    title: 'FastAPI Development',
    category: 'Backend Development',
    description: 'Build modern and high-performance REST APIs using Python.',
    lessons: 20,
    icon: Server,
    color: 'text-cyan-600',
    background: 'bg-cyan-100'
  },
  {
    id: 4,
    title: 'SQL & Databases',
    category: 'Database Management',
    description: 'Learn SQL queries, database design and PostgreSQL.',
    lessons: 24,
    icon: Database,
    color: 'text-orange-600',
    background: 'bg-orange-100'
  },
  {
    id: 5,
    title: 'HTML & CSS',
    category: 'Frontend Development',
    description: 'Learn to build responsive and modern websites.',
    lessons: 15,
    icon: Layers,
    color: 'text-pink-600',
    background: 'bg-pink-100'
  },
  {
    id: 6,
    title: 'Generative AI & LLM',
    category: 'Artificial Intelligence',
    description: 'Explore large language models and generative AI applications.',
    lessons: 30,
    icon: BrainCircuit,
    color: 'text-violet-600',
    background: 'bg-violet-100'
  }
]


function Courses() {

  // State Management

  const [courses, setCourses] = useState(
    catalog.map(c => ({
      ...c,
      completed: 0,
      progress: 0
    }))
  )

  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All Courses')
  const [message, setMessage] = useState('')
  const [lesson, setLesson] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)


  // Load Course Progress From Backend

  useEffect(() => {

    api('/api/learning')

      .then(rows => {

        setCourses(
          catalog.map(c => {

            const saved = rows.filter(
              x =>
                x.kind === 'course' &&
                x.payload?.id === c.id
            )

            const completed = Math.min(
              c.lessons,
              Math.max(
                0,
                ...saved.map(
                  x => Number(x.payload.completed) || 0
                )
              )
            )

            return {
              ...c,
              completed,
              progress: Math.round(
                completed / c.lessons * 100
              )
            }

          })
        )

      })

      .catch(e => {
        setLoadFailed(true)
        setMessage(e.message || 'Unable to load course progress.')
      })

      .finally(() => {
        setLoadingCourses(false)
      })

  }, [])


  // Generate AI Lesson

  async function openLesson(
    course,
    number = Math.min(course.completed + 1, course.lessons)
  ) {

    if (busy || loadingCourses || loadFailed) return

    if (
      number < 1 ||
      number > course.lessons ||
      number > course.completed + 1
    ) return

    setBusy(true)
    setMessage('')

    try {

      const content = await ai(
        'tutor',
        `You are Anbitra AI, an intelligent educational tutor.

        Course: ${course.title}
        Current lesson: ${number}
        Total lessons: ${course.lessons}

        Teach ONLY the selected lesson.

        Follow this structure:

        # Lesson Title

        ## Learning Objectives

        ## Core Concepts

        ## How It Works

        ## Real-World Examples

        ## Practical Implementation

        ## Practice Exercise

        ## Solution

        ## Key Takeaways

        Requirements:

        - Explain concepts in simple and clear English.
        - Increase difficulty progressively.
        - Focus on the selected lesson.
        - Do not generate the entire course curriculum.
        - Use proper Markdown headings.
        - Use valid Markdown tables when useful.
        - Keep table columns consistent.
        - Use fenced code blocks with language names.
        - Include practical examples.
        - Use blockquotes for important concepts.
        - Include exercises and solutions.
        - Avoid unnecessary repetition.
        - Make the content suitable for an educational platform.`
      )

      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('AI returned an empty lesson.')
      }

      setLesson({
        course,
        content,
        number
      })

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

    } catch (e) {

      setMessage(
        e.message || 'Unable to generate lesson.'
      )

    } finally {

      setBusy(false)

    }

  }


  // Save Lesson Progress

  async function completeLesson() {

    if (!lesson || busy) return

    const course = lesson.course

    if (lesson.number <= course.completed) return

    if (lesson.number !== course.completed + 1) return

    setBusy(true)
    setMessage('')

    const completed = Math.max(
      course.completed,
      lesson.number
    )

    const progress = Math.round(
      completed / course.lessons * 100
    )

    try {

      await api('/api/learning/course', {
        id: course.id,
        title: course.title,
        completed,
        progress,
        total: course.lessons
      })

      const updatedCourse = {
        ...course,
        completed,
        progress
      }

      setCourses(previous =>
        previous.map(c =>
          c.id === course.id
            ? updatedCourse
            : c
        )
      )

      setLesson(previous => ({
        ...previous,
        course: updatedCourse
      }))

    } catch (e) {

      setMessage(
        e.message || 'Unable to save lesson progress.'
      )

    } finally {

      setBusy(false)

    }

  }


  // Course Filters

  const filters = [
    'All Courses',
    'In Progress',
    'Completed',
    'Not Started'
  ]


  const filteredCourses = courses.filter(course => {

    const query = search.trim().toLowerCase()

    const matchesSearch =
      course.title.toLowerCase().includes(query) ||
      course.category.toLowerCase().includes(query)

    const matchesFilter =
      activeFilter === 'All Courses' ||

      (
        activeFilter === 'In Progress' &&
        course.progress > 0 &&
        course.progress < 100
      ) ||

      (
        activeFilter === 'Completed' &&
        course.progress === 100
      ) ||

      (
        activeFilter === 'Not Started' &&
        course.progress === 0
      )

    return matchesSearch && matchesFilter

  })


  // Anbitra Learning Workspace

  if (lesson) {

    const { course, number, content } = lesson
    const CourseIcon = course.icon

    return (

      <div className="anbitra-workspace">

        {/* Back Button */}

        <button
          type="button"
          className="workspace-back"
          disabled={busy}
          onClick={() => {
            setLesson(null)
            setMessage('')
          }}
        >
          <ArrowLeft size={18} />
          Back to courses
        </button>


        <div className="workspace-grid">

          {/* Learning Path Sidebar */}

          <aside className="workspace-sidebar">

            <div className="workspace-course-icon">
              <CourseIcon size={30} />
            </div>

            <h2>{course.title}</h2>

            <p className="workspace-muted">
              {course.category}
            </p>


            {/* Course Progress */}

            <div className="workspace-progress-label">

              <span>Course progress</span>

              <strong>{course.progress}%</strong>

            </div>

            <div
              className="workspace-progress"
              role="progressbar"
              aria-label="Course progress"
              aria-valuenow={course.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >

              <div
                style={{
                  width: `${course.progress}%`
                }}
              />

            </div>

            <p className="workspace-muted">
              {course.completed} of {course.lessons}
              {' '}lessons completed
            </p>


            <div className="workspace-divider" />

            <h3>Learning path</h3>


            {/* Lesson Navigation List */}

            <div className="workspace-lesson-list">

              {Array.from(
                { length: course.lessons },
                (_, index) => {

                  const n = index + 1

                  const completed =
                    n <= course.completed

                  const available =
                    n <= course.completed + 1

                  return (

                    <button
                      type="button"
                      key={n}
                      disabled={busy || !available}
                      aria-current={
                        number === n ? 'step' : undefined
                      }
                      className={`workspace-lesson ${
                        number === n ? 'active' : ''
                      }`}
                      onClick={() => {
                        if (n !== number) {
                          openLesson(course, n)
                        }
                      }}
                    >

                      {completed ? (

                        <CheckCircle2
                          size={18}
                          className="text-green-500"
                        />

                      ) : available ? (

                        <BookOpen size={18} />

                      ) : (

                        <Lock size={16} />

                      )}

                      <span>Lesson {n}</span>

                      {number === n && (
                        <ChevronRight size={16} />
                      )}

                    </button>

                  )

                }
              )}

            </div>

          </aside>


          {/* Main Learning Area */}

          <main className="workspace-main">

            {/* Anbitra Signature Header */}

            <header className="workspace-hero">

              <div className="workspace-brand">

                <Sparkles size={17} />

                ANBITRA LEARNING WORKSPACE

              </div>

              <h1>{course.title}</h1>

              <p>
                Learn. Practice. Build your knowledge.
              </p>

              <div className="workspace-meta">

                <span>

                  <BookOpen size={16} />

                  Lesson {number} of {course.lessons}

                </span>

                <span>

                  <Sparkles size={16} />

                  AI-powered lesson

                </span>

                {number <= course.completed && (

                  <span>

                    <CheckCircle2 size={16} />

                    Completed

                  </span>

                )}

              </div>

            </header>


            {/* AI Generated Lesson Content */}

            <article className="workspace-content">

              {message && (

                <div
                  role="alert"
                  className="bg-red-50 text-red-700 rounded-xl p-4 mb-5"
                >
                  {message}
                </div>

              )}


              {busy ? (

                <div
                  className="workspace-loading"
                  role="status"
                >

                  <Loader2
                    size={34}
                    className="animate-spin"
                  />

                  <h3>
                    Processing your lesson...
                  </h3>

                  <p>Please wait a moment.</p>

                </div>

              ) : (

                <AIContent content={content} />

              )}

            </article>


            {/* Bottom Navigation */}

            <footer className="workspace-footer">

              <button
                type="button"
                className="workspace-secondary"
                disabled={number === 1 || busy}
                onClick={() =>
                  openLesson(course, number - 1)
                }
              >

                <ChevronLeft size={18} />

                Previous

              </button>


              <button
                type="button"
                className="workspace-complete"
                disabled={
                  busy ||
                  number <= course.completed
                }
                onClick={completeLesson}
              >

                <CheckCircle2 size={18} />

                {number <= course.completed
                  ? 'Completed'
                  : 'Mark complete'
                }

              </button>


              <button
                type="button"
                className="workspace-primary"
                disabled={
                  busy ||
                  number === course.lessons ||
                  number > course.completed
                }
                onClick={() =>
                  openLesson(course, number + 1)
                }
              >

                Next lesson

                <ChevronRight size={18} />

              </button>

            </footer>

          </main>

        </div>

      </div>

    )

  }


  // Main Courses Dashboard

  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          My Courses
        </h1>

        <p className="text-gray-500 mt-2">
          Explore your courses and continue your learning journey.
        </p>

      </div>


      {/* Course Statistics */}

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">

          <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">

            <BookOpen size={26} />

          </div>

          <div>

            <h2 className="text-2xl font-bold text-gray-900">
              {courses.length}
            </h2>

            <p className="text-sm text-gray-500">
              Total Courses
            </p>

          </div>

        </div>


        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">

          <div className="bg-orange-100 text-orange-600 p-3 rounded-xl">

            <Clock size={26} />

          </div>

          <div>

            <h2 className="text-2xl font-bold text-gray-900">

              {courses.filter(
                course =>
                  course.progress > 0 &&
                  course.progress < 100
              ).length}

            </h2>

            <p className="text-sm text-gray-500">
              In Progress
            </p>

          </div>

        </div>


        <div className="bg-white border border-gray-200 rounded-2xl p-5 flex items-center gap-4">

          <div className="bg-green-100 text-green-600 p-3 rounded-xl">

            <CircleCheck size={26} />

          </div>

          <div>

            <h2 className="text-2xl font-bold text-gray-900">

              {courses.filter(
                course => course.progress === 100
              ).length}

            </h2>

            <p className="text-sm text-gray-500">
              Completed
            </p>

          </div>

        </div>

      </section>


      {/* Search Bar */}

      <div className="relative max-w-md">

        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="search"
          aria-label="Search courses"
          placeholder="Search your courses..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:ring-2 focus:ring-indigo-500"
        />

      </div>


      {/* Filter Buttons */}

      <div className="flex flex-wrap gap-3">

        {filters.map(filter => (

          <button
            key={filter}
            type="button"
            aria-pressed={activeFilter === filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
              activeFilter === filter
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-indigo-50'
            }`}
          >

            {filter}

          </button>

        ))}

      </div>


      {/* Result Count */}

      <p className="text-sm text-gray-500">

        Showing {filteredCourses.length} courses

      </p>


      {/* Error Message */}

      {message && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4"
        >

          {message}

          {loadFailed && (

            <button
              type="button"
              className="ml-3 font-semibold underline"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>

          )}

        </div>

      )}


      {/* Loading State */}

      {(busy || loadingCourses) && (

        <div
          role="status"
          className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 flex items-center gap-4 text-indigo-700"
        >

          <Loader2
            size={28}
            className="animate-spin"
          />

          <div>

            <h3 className="font-semibold">

              {loadingCourses
                ? 'Loading your courses...'
                : 'Anbitra AI is preparing your lesson...'
              }

            </h3>

            <p className="text-sm mt-1">
              Please wait a moment.
            </p>

          </div>

        </div>

      )}


      {/* Course Cards */}

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {filteredCourses.map(course => {

          const Icon = course.icon

          return (

            <article
              key={course.id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg transition flex flex-col"
            >

              {/* Course Banner */}

              <div className={`${course.background} ${course.color} h-36 flex items-center justify-center`}>

                <Icon
                  size={64}
                  strokeWidth={1.5}
                />

              </div>


              {/* Course Details */}

              <div className="p-6 flex flex-col flex-1">

                <div className="flex justify-between items-center gap-2 mb-3">

                  <span className={`${course.color} text-xs font-semibold`}>

                    {course.category}

                  </span>

                  <span className="text-xs text-gray-500">

                    {course.lessons} Lessons

                  </span>

                </div>


                <h2 className="text-xl font-bold text-gray-900 mb-2">

                  {course.title}

                </h2>


                <p className="text-sm text-gray-500 leading-relaxed mb-6 flex-1">

                  {course.description}

                </p>


                {/* Course Progress */}

                <div className="flex justify-between text-sm mb-2">

                  <span className="text-gray-500">

                    {course.completed}/{course.lessons} Lessons

                  </span>

                  <span className={`${course.color} font-semibold`}>

                    {course.progress}%

                  </span>

                </div>


                <div
                  role="progressbar"
                  aria-label={`${course.title} progress`}
                  aria-valuenow={course.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-2 bg-gray-100 rounded-full overflow-hidden"
                >

                  <div
                    className={`h-full rounded-full transition-all ${
                      course.progress === 100
                        ? 'bg-green-500'
                        : 'bg-indigo-600'
                    }`}
                    style={{
                      width: `${course.progress}%`
                    }}
                  />

                </div>


                {/* Open Course */}

                <button
                  type="button"
                  disabled={
                    busy ||
                    loadingCourses ||
                    loadFailed
                  }
                  onClick={() => openLesson(course)}
                  className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >

                  {course.progress === 100
                    ? 'Review Course'
                    : course.progress === 0
                      ? 'Start lesson'
                      : 'Continue learning'
                  }

                  <ArrowRight size={18} />

                </button>

              </div>

            </article>

          )

        })}

      </section>


      {/* Empty Search Result */}

      {filteredCourses.length === 0 && (

        <div className="bg-white border border-gray-200 rounded-2xl py-16 text-center">

          <Search
            size={48}
            className="mx-auto text-gray-300 mb-4"
          />

          <h2 className="text-xl font-semibold text-gray-900">

            No courses found

          </h2>

          <p className="text-gray-500 mt-2">

            Try a different search or filter.

          </p>

          <button
            type="button"
            onClick={() => {
              setSearch('')
              setActiveFilter('All Courses')
            }}
            className="mt-5 text-indigo-600 font-semibold cursor-pointer"
          >

            Clear Filters

          </button>

        </div>

      )}

    </div>

  )

}

export default Courses