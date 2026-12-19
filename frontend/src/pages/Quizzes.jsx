import { api, ai } from '../services/api'

import { useState, useEffect } from 'react'

import {
  ClipboardCheck,
  Sparkles,
  BrainCircuit,
  Clock,
  Trophy,
  CheckCircle,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  History
} from 'lucide-react'

// Temporary Question Bank

const questionBank = {

  Python: [
    {
      question: 'Which Python data type is immutable?',
      options: ['List', 'Dictionary', 'Tuple', 'Set'],
      correct: 2,
      explanation: 'A tuple cannot be modified after creation.'
    },
    {
      question: 'Which keyword defines a function?',
      options: ['function', 'def', 'func', 'define'],
      correct: 1,
      explanation: 'Python uses the def keyword to define functions.'
    },
    {
      question: 'What is the output of len([1, 2, 3])?',
      options: ['2', '3', '4', 'Error'],
      correct: 1,
      explanation: 'The list contains three elements.'
    },
    {
      question: 'Which keyword handles exceptions?',
      options: ['catch', 'error', 'except', 'handle'],
      correct: 2,
      explanation: 'The except block handles exceptions in Python.'
    },
    {
      question: 'Which method adds an item to a list?',
      options: ['append()', 'push()', 'add()', 'join()'],
      correct: 0,
      explanation: 'append() adds an element to the end of a list.'
    }
  ],

  'Machine Learning': [
    {
      question: 'Which learning method uses labeled data?',
      options: [
        'Unsupervised Learning',
        'Supervised Learning',
        'Reinforcement Learning',
        'Clustering'
      ],
      correct: 1,
      explanation: 'Supervised learning trains models using labeled examples.'
    },
    {
      question: 'Which technique predicts continuous values?',
      options: ['Classification', 'Clustering', 'Regression', 'Tokenization'],
      correct: 2,
      explanation: 'Regression predicts continuous numerical values.'
    },
    {
      question: 'What is overfitting?',
      options: [
        'Learning training data too closely',
        'Collecting more data',
        'Removing all features',
        'Improving generalization'
      ],
      correct: 0,
      explanation: 'Overfitting causes poor generalization to unseen data.'
    },
    {
      question: 'Which library is commonly used for classical ML?',
      options: ['FastAPI', 'Flask', 'Scikit-learn', 'Django'],
      correct: 2,
      explanation: 'Scikit-learn provides classical machine learning algorithms.'
    },
    {
      question: 'Which algorithm is used for clustering?',
      options: ['Linear Regression', 'K-Means', 'Logistic Regression', 'Ridge Regression'],
      correct: 1,
      explanation: 'K-Means groups similar data points into clusters.'
    }
  ],

  FastAPI: [
    {
      question: 'FastAPI is primarily used for what?',
      options: ['Image Editing', 'Building APIs', 'Game Development', 'Video Editing'],
      correct: 1,
      explanation: 'FastAPI is a Python framework for building web APIs.'
    },
    {
      question: 'Which library provides data validation?',
      options: ['NumPy', 'Pandas', 'Pydantic', 'Matplotlib'],
      correct: 2,
      explanation: 'Pydantic validates and serializes data.'
    },
    {
      question: 'Which server commonly runs FastAPI?',
      options: ['Uvicorn', 'MySQL', 'React', 'PostgreSQL'],
      correct: 0,
      explanation: 'Uvicorn is an ASGI server.'
    },
    {
      question: 'Which HTTP method retrieves data?',
      options: ['POST', 'DELETE', 'GET', 'PATCH'],
      correct: 2,
      explanation: 'GET is used to retrieve resources.'
    },
    {
      question: 'What is the default Swagger UI path?',
      options: ['/api', '/docs', '/home', '/admin'],
      correct: 1,
      explanation: 'FastAPI provides interactive Swagger documentation at /docs by default.'
    }
  ],

  SQL: [
    {
      question: 'Which command retrieves records?',
      options: ['INSERT', 'DELETE', 'SELECT', 'UPDATE'],
      correct: 2,
      explanation: 'SELECT retrieves records from database tables.'
    },
    {
      question: 'Which key uniquely identifies a record?',
      options: ['Foreign Key', 'Primary Key', 'Index', 'Default'],
      correct: 1,
      explanation: 'A primary key uniquely identifies each record.'
    },
    {
      question: 'Which command modifies existing records?',
      options: ['UPDATE', 'SELECT', 'CREATE', 'DROP'],
      correct: 0,
      explanation: 'UPDATE modifies existing records.'
    },
    {
      question: 'Which operation combines rows from tables?',
      options: ['DELETE', 'JOIN', 'DROP', 'TRUNCATE'],
      correct: 1,
      explanation: 'JOIN combines rows based on a related condition.'
    },
    {
      question: 'Which clause filters rows?',
      options: ['ORDER BY', 'GROUP BY', 'WHERE', 'SELECT'],
      correct: 2,
      explanation: 'WHERE filters rows based on a condition.'
    }
  ]

}


function Quizzes() {

  const [topic, setTopic] = useState('Python')
  const [difficulty, setDifficulty] = useState('Beginner')
  const [questionCount, setQuestionCount] = useState(5)

  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [status, setStatus] = useState('idle')
  const [activeQuiz, setActiveQuiz] = useState(null)

  const [seconds, setSeconds] = useState(0)
  const [startedAt, setStartedAt] = useState(null)
  const [history, setHistory] = useState([])
  useEffect(()=>{api('/api/learning').then(rows=>setHistory(rows.filter(x=>x.kind==='quiz_result').map(x=>x.payload))).catch(()=>{})},[])


  // Quiz Timer

  useEffect(() => {

    if (status !== 'active' || startedAt === null) return

    const timer = setInterval(() => {

      setSeconds(
        Math.floor((Date.now() - startedAt) / 1000)
      )

    }, 1000)

    return () => clearInterval(timer)

  }, [status, startedAt])


  // Format Timer

  const formatTime = (time) => {

    const minutes = Math.floor(time / 60)
    const remainingSeconds = time % 60

    return `${String(minutes).padStart(2, '0')}:${String(
      remainingSeconds
    ).padStart(2, '0')}`

  }


  // Generate Quiz

  const generateQuiz = async (e) => {

    e.preventDefault()

    let selectedQuestions; try {selectedQuestions=await ai('quiz',topic,{count:Number(questionCount),difficulty});} catch(error){alert(error.message);return;}

    setQuestions(selectedQuestions)

    setActiveQuiz({
      topic,
      difficulty
    })

    setCurrentIndex(0)
    setAnswers({})
    setSeconds(0)
    setStartedAt(Date.now())
    setStatus('active')

  }


  // Select Answer

  const selectAnswer = (optionIndex) => {

    setAnswers((previous) => ({
      ...previous,
      [currentIndex]: optionIndex
    }))

  }


  // Calculate Score

  const score = questions.filter(
    (question, index) => answers[index] === question.correct
  ).length

  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0


  // Submit Quiz

  const submitQuiz = () => {

    if (status !== 'active') return

    const elapsed = Math.floor(
      (Date.now() - startedAt) / 1000
    )

    setSeconds(elapsed)

    const result = {

      id: crypto.randomUUID(),

      topic: activeQuiz.topic,

      difficulty: activeQuiz.difficulty,

      score,

      total: questions.length,

      percentage,

      time: elapsed,

      date: new Date().toLocaleDateString()

    }

    api('/api/learning/quiz_result',result).catch(e=>alert(e.message));
    setHistory((previous) => [
      result,
      ...previous
    ])

    setStatus('completed')

  }


  // Retake Quiz

  const retakeQuiz = () => {

    setAnswers({})
    setCurrentIndex(0)
    setSeconds(0)
    setStartedAt(Date.now())
    setStatus('active')

  }


  // Create New Quiz

  const newQuiz = () => {

    setStatus('idle')
    setQuestions([])
    setAnswers({})
    setCurrentIndex(0)
    setSeconds(0)
    setStartedAt(null)
    setActiveQuiz(null)

  }


  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          AI Quiz Generator
        </h1>

        <p className="text-gray-500 mt-2">
          Test your knowledge and improve your learning performance.
        </p>

      </div>


      {/* Welcome Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-8 text-white">

        <div className="flex items-center gap-5">

          <div className="bg-white/20 rounded-2xl p-4">
            <ClipboardCheck size={40} />
          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Challenge Your Knowledge
            </h2>

            <p className="text-indigo-100 mt-2">
              Practice interactive quizzes and track your progress.
            </p>

          </div>

        </div>

      </section>


      {/* Quiz Generator */}

      {status === 'idle' && (

        <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">

          <div className="flex items-center gap-3 mb-6">

            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
              <BrainCircuit size={26} />
            </div>

            <h2 className="text-xl font-bold">
              Generate New Quiz
            </h2>

          </div>


          <form
            onSubmit={generateQuiz}
            className="space-y-6"
          >

            <div>

              <label
                htmlFor="quizTopic"
                className="block text-sm font-semibold mb-2"
              >
                Select Topic
              </label>

              <select
                id="quizTopic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full border border-gray-200 bg-gray-50 rounded-xl p-4 outline-none"
              >

                {Object.keys(questionBank).map((item) => (

                  <option key={item} value={item}>
                    {item}
                  </option>

                ))}

              </select>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              <div>

                <label
                  htmlFor="difficulty"
                  className="block text-sm font-semibold mb-2"
                >
                  Difficulty Level
                </label>

                <select
                  id="difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full border border-gray-200 bg-gray-50 rounded-xl p-4 outline-none"
                >

                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>

                </select>

              </div>


              <div>

                <label
                  htmlFor="questionCount"
                  className="block text-sm font-semibold mb-2"
                >
                  Number of Questions
                </label>

                <select
                  id="questionCount"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full border border-gray-200 bg-gray-50 rounded-xl p-4 outline-none"
                >

                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>

                </select>

              </div>

            </div>


            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >

              <Sparkles size={20} />

              Generate Quiz

            </button>

            <p className="text-xs text-gray-500 text-center">
              AI-generated questions may contain errors.
            </p>

          </form>

        </section>

      )}


      {/* Active Quiz */}

      {status === 'active' && questions.length > 0 && (

        <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 space-y-6">

          {/* Quiz Header */}

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>

              <h2 className="text-xl font-bold">
                {activeQuiz.topic} Quiz
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                Question {currentIndex + 1} of {questions.length}
              </p>

            </div>

            <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 rounded-xl px-4 py-3 font-semibold">

              <Clock size={20} />

              {formatTime(seconds)}

            </div>

          </div>


          {/* Progress Bar */}

          <div>

            <div className="flex justify-between text-sm text-gray-500 mb-2">

              <span>Answered</span>

              <span>
                {Object.keys(answers).length}/{questions.length}
              </span>

            </div>

            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">

              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{
                  width: `${Object.keys(answers).length / questions.length * 100}%`
                }}
              />

            </div>

          </div>


          {/* Question Navigation */}

          <div className="flex flex-wrap gap-2">

            {questions.map((_, index) => (

              <button
                key={index}
                type="button"
                onClick={() => setCurrentIndex(index)}
                className={`w-10 h-10 rounded-lg font-semibold cursor-pointer ${
                  currentIndex === index
                    ? 'bg-indigo-600 text-white'
                    : answers[index] !== undefined
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-600'
                }`}
              >

                {index + 1}

              </button>

            ))}

          </div>


          {/* Question */}

          <h2 className="text-2xl font-bold text-gray-900">

            {questions[currentIndex].question}

          </h2>


          {/* Answer Options */}

          <div className="space-y-3">

            {questions[currentIndex].options.map((option, index) => (

              <button
                key={index}
                type="button"
                aria-pressed={answers[currentIndex] === index}
                onClick={() => selectAnswer(index)}
                className={`w-full flex items-center gap-4 border rounded-xl p-4 text-left cursor-pointer transition-colors ${
                  answers[currentIndex] === index
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >

                <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-semibold ${
                  answers[currentIndex] === index
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}>

                  {String.fromCharCode(65 + index)}

                </span>

                <span className="flex-1">
                  {option}
                </span>

                {answers[currentIndex] === index && (

                  <CheckCircle
                    size={20}
                    className="text-indigo-600"
                  />

                )}

              </button>

            ))}

          </div>


          {/* Navigation */}

          <div className="flex items-center justify-between gap-3">

            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(currentIndex - 1)}
              className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 disabled:opacity-40 cursor-pointer"
            >

              <ChevronLeft size={20} />

              Previous

            </button>


            {currentIndex < questions.length - 1 ? (

              <button
                type="button"
                onClick={() => setCurrentIndex(currentIndex + 1)}
                className="flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-4 py-3 cursor-pointer"
              >

                Next

                <ChevronRight size={20} />

              </button>

            ) : (

              <button
                type="button"
                disabled={Object.keys(answers).length !== questions.length}
                onClick={submitQuiz}
                className="bg-green-600 text-white rounded-xl px-5 py-3 font-semibold disabled:opacity-40 cursor-pointer"
              >

                Submit Quiz

              </button>

            )}

          </div>

          {currentIndex === questions.length - 1 &&
            Object.keys(answers).length !== questions.length && (

              <p className="text-sm text-orange-600 text-center">
                Answer all questions before submitting.
              </p>

          )}

        </section>

      )}


      {/* Quiz Results */}

      {status === 'completed' && (

        <div className="space-y-6">

          <section className="bg-white border border-gray-200 rounded-2xl p-8 text-center">

            <Trophy
              size={65}
              className="text-yellow-500 mx-auto mb-4"
            />

            <h2 className="text-3xl font-bold">
              Quiz Completed!
            </h2>

            <p className="text-gray-500 mt-2">
              {activeQuiz.topic} — Quiz Results
            </p>


            {/* Circular Score */}

            <div
              className="w-40 h-40 rounded-full mx-auto my-8 flex items-center justify-center"
              style={{
                background: `conic-gradient(#4f46e5 ${percentage}%, #e5e7eb 0)`
              }}
            >

              <div className="w-32 h-32 bg-white rounded-full flex flex-col items-center justify-center">

                <h3 className="text-4xl font-bold text-indigo-600">
                  {percentage}%
                </h3>

                <p className="text-sm text-gray-500">
                  Your Score
                </p>

              </div>

            </div>


            {/* Result Statistics */}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <div className="bg-indigo-50 rounded-xl p-4">

                <h3 className="text-2xl font-bold text-indigo-600">
                  {questions.length}
                </h3>

                <p className="text-sm text-gray-600">
                  Total Questions
                </p>

              </div>

              <div className="bg-green-50 rounded-xl p-4">

                <h3 className="text-2xl font-bold text-green-600">
                  {score}
                </h3>

                <p className="text-sm text-gray-600">
                  Correct
                </p>

              </div>

              <div className="bg-red-50 rounded-xl p-4">

                <h3 className="text-2xl font-bold text-red-600">
                  {questions.length - score}
                </h3>

                <p className="text-sm text-gray-600">
                  Incorrect
                </p>

              </div>

              <div className="bg-orange-50 rounded-xl p-4">

                <h3 className="text-2xl font-bold text-orange-600">
                  {formatTime(seconds)}
                </h3>

                <p className="text-sm text-gray-600">
                  Time Taken
                </p>

              </div>

            </div>


            {/* Result Actions */}

            <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">

              <button
                onClick={retakeQuiz}
                className="bg-indigo-600 text-white rounded-xl px-6 py-3 flex items-center justify-center gap-2 cursor-pointer"
              >

                <RotateCcw size={18} />

                Retake Quiz

              </button>

              <button
                onClick={newQuiz}
                className="border border-gray-200 rounded-xl px-6 py-3 cursor-pointer"
              >

                New Quiz

              </button>

            </div>

          </section>


          {/* Answer Review */}

          <section className="bg-white border border-gray-200 rounded-2xl p-6 space-y-5">

            <h2 className="text-xl font-bold">
              Answer Review
            </h2>

            {questions.map((question, index) => {

              const isCorrect =
                answers[index] === question.correct

              return (

                <article
                  key={index}
                  className={`border rounded-xl p-5 ${
                    isCorrect
                      ? 'border-green-200 bg-green-50'
                      : 'border-red-200 bg-red-50'
                  }`}
                >

                  <div className="flex items-start gap-3">

                    {isCorrect ? (

                      <CheckCircle className="text-green-600 shrink-0" />

                    ) : (

                      <XCircle className="text-red-600 shrink-0" />

                    )}

                    <div>

                      <h3 className="font-bold">

                        {index + 1}. {question.question}

                      </h3>

                      <p className="text-sm mt-3">

                        Your answer: {question.options[answers[index]]}

                      </p>

                      <p className="text-sm font-semibold text-green-700 mt-2">

                        Correct answer: {question.options[question.correct]}

                      </p>

                      <p className="text-sm text-gray-600 mt-3">

                        {question.explanation}

                      </p>

                    </div>

                  </div>

                </article>

              )

            })}

          </section>

        </div>

      )}


      {/* Quiz History */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <History className="text-indigo-600" />

          <h2 className="text-xl font-bold">
            Quiz History
          </h2>

        </div>

        {history.length === 0 ? (

          <p className="text-gray-500 text-sm">
            No quiz attempts yet.
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-gray-50 text-gray-600">

                <tr>

                  <th className="p-3">Topic</th>
                  <th className="p-3">Difficulty</th>
                  <th className="p-3">Score</th>
                  <th className="p-3">Percentage</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Date</th>

                </tr>

              </thead>

              <tbody>

                {history.map((item) => (

                  <tr
                    key={item.id}
                    className="border-b border-gray-100"
                  >

                    <td className="p-3 font-semibold">
                      {item.topic}
                    </td>

                    <td className="p-3">
                      {item.difficulty}
                    </td>

                    <td className="p-3">
                      {item.score}/{item.total}
                    </td>

                    <td className="p-3 font-bold text-indigo-600">
                      {item.percentage}%
                    </td>

                    <td className="p-3">
                      {formatTime(item.time)}
                    </td>

                    <td className="p-3">
                      {item.date}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>

  )

}

export default Quizzes
