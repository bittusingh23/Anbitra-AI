import { api, ai } from '../services/api'

import { useState } from 'react'

import {
  Layers,
  Sparkles,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle,
  BookOpen
} from 'lucide-react'


// Temporary Flashcard Data

const flashcardData = {

  Python: [
    {
      question: 'What is Python?',
      answer: 'Python is a high-level, interpreted, general-purpose programming language.'
    },
    {
      question: 'What is a list?',
      answer: 'A list is an ordered and mutable collection of elements.'
    },
    {
      question: 'What is a tuple?',
      answer: 'A tuple is an ordered and immutable collection of elements.'
    },
    {
      question: 'What is OOP?',
      answer: 'Object-oriented programming organizes programs using classes and objects.'
    },
    {
      question: 'What is a lambda function?',
      answer: 'A small anonymous function defined using the lambda keyword.'
    }
  ],

  'Machine Learning': [
    {
      question: 'What is Machine Learning?',
      answer: 'A branch of AI that enables computers to learn patterns from data.'
    },
    {
      question: 'What is Supervised Learning?',
      answer: 'Training a model using labeled data.'
    },
    {
      question: 'What is Overfitting?',
      answer: 'When a model learns training data too closely and performs poorly on unseen data.'
    },
    {
      question: 'What is Regression?',
      answer: 'A technique used to predict continuous numerical values.'
    },
    {
      question: 'What is Classification?',
      answer: 'A technique used to predict discrete categories or classes.'
    }
  ],

  FastAPI: [
    {
      question: 'What is FastAPI?',
      answer: 'A modern Python framework for building APIs.'
    },
    {
      question: 'What is Pydantic?',
      answer: 'A Python library for data validation and serialization.'
    },
    {
      question: 'What is Uvicorn?',
      answer: 'An ASGI server used to run FastAPI applications.'
    },
    {
      question: 'What is a GET request?',
      answer: 'An HTTP method used to retrieve resources.'
    },
    {
      question: 'What is CORS?',
      answer: 'Cross-Origin Resource Sharing controls whether browsers allow cross-origin requests.'
    }
  ],

  SQL: [
    {
      question: 'What is SQL?',
      answer: 'Structured Query Language is used to interact with relational databases.'
    },
    {
      question: 'What is a Primary Key?',
      answer: 'A column or group of columns that uniquely identifies each record.'
    },
    {
      question: 'What is a Foreign Key?',
      answer: 'A column or group of columns that references a key in another or the same table.'
    },
    {
      question: 'What is a JOIN?',
      answer: 'An operation that combines rows from related tables.'
    },
    {
      question: 'What is Normalization?',
      answer: 'Organizing database tables to reduce redundancy and improve data integrity.'
    }
  ]

}


function Flashcards() {

  const [topic, setTopic] = useState('Python')
  const [cards, setCards] = useState([])
  const [deckTopic, setDeckTopic] = useState('')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [mastered, setMastered] = useState([])


  // Generate Flashcards

  const generateCards = async (e) => {

    e.preventDefault()

    try {setCards(await ai('flashcards',topic,{count:5}));} catch(error){alert(error.message);return;}
    setDeckTopic(topic)
    setCurrentIndex(0)
    setFlipped(false)
    setMastered([])

  }


  // Next Card

  const nextCard = () => {

    if (currentIndex < cards.length - 1) {

      setCurrentIndex(currentIndex + 1)
      setFlipped(false)

    }

  }


  // Previous Card

  const previousCard = () => {

    if (currentIndex > 0) {

      setCurrentIndex(currentIndex - 1)
      setFlipped(false)

    }

  }


  // Mark Card as Mastered

  const markMastered = () => {

    setMastered((previous) =>

      previous.includes(currentIndex)

        ? previous.filter((item) => item !== currentIndex)

        : [...previous, currentIndex]

    )

  }


  // Reset Study Session

  const resetCards = () => {

    setCurrentIndex(0)
    setFlipped(false)
    setMastered([])

  }


  const progress = cards.length

    ? Math.round((mastered.length / cards.length) * 100)

    : 0


  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          AI Flashcards
        </h1>

        <p className="text-gray-500 mt-2">
          Learn smarter with interactive flashcards.
        </p>

      </div>


      {/* Welcome Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-8 text-white">

        <div className="flex items-center gap-5">

          <div className="bg-white/20 rounded-2xl p-4">

            <Layers size={40} />

          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Master Concepts Faster
            </h2>

            <p className="text-indigo-100 mt-2">
              Practice, revise and strengthen your knowledge.
            </p>

          </div>

        </div>

      </section>


      {/* Flashcard Generator */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">

            <BrainCircuit size={26} />

          </div>

          <h2 className="text-xl font-bold">
            Flashcard Generator
          </h2>

        </div>


        <form
          onSubmit={generateCards}
          className="space-y-5"
        >

          <div>

            <label
              htmlFor="topic"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Select Topic
            </label>

            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full border border-gray-200 bg-gray-50 rounded-xl p-4 outline-none focus:ring-2 focus:ring-indigo-500"
            >

              {Object.keys(flashcardData).map((item) => (

                <option key={item} value={item}>
                  {item}
                </option>

              ))}

            </select>

          </div>


          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >

            <Sparkles size={20} />

            Generate Flashcards

          </button>

          <p className="text-xs text-gray-500 text-center">
            Preview mode — predefined flashcards.
          </p>

        </form>

      </section>


      {/* Study Area */}

      {cards.length > 0 && (

        <section className="space-y-6">

          <h2 className="text-xl font-bold text-gray-900">
            {deckTopic} — Study Deck
          </h2>


          {/* Statistics */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

            <div className="bg-white border border-gray-200 rounded-2xl p-5">

              <Layers className="text-indigo-600 mb-3" />

              <h3 className="text-2xl font-bold">
                {cards.length}
              </h3>

              <p className="text-sm text-gray-500">
                Total Cards
              </p>

            </div>


            <div className="bg-white border border-gray-200 rounded-2xl p-5">

              <CheckCircle className="text-green-600 mb-3" />

              <h3 className="text-2xl font-bold">
                {mastered.length}
              </h3>

              <p className="text-sm text-gray-500">
                Mastered
              </p>

            </div>


            <div className="bg-white border border-gray-200 rounded-2xl p-5">

              <BookOpen className="text-orange-500 mb-3" />

              <h3 className="text-2xl font-bold">
                {cards.length - mastered.length}
              </h3>

              <p className="text-sm text-gray-500">
                Remaining
              </p>

            </div>

          </div>


          {/* Progress Bar */}

          <div className="bg-white border border-gray-200 rounded-2xl p-5">

            <div className="flex justify-between mb-3">

              <span className="font-semibold">
                Study Progress
              </span>

              <span className="text-indigo-600 font-bold">
                {progress}%
              </span>

            </div>

            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">

              <div
                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />

            </div>

          </div>


          {/* Flashcard */}

          <div className="bg-white border border-gray-200 rounded-2xl p-6">

            <p className="text-center text-gray-500 mb-5">

              Card {currentIndex + 1} of {cards.length}

            </p>


            <button
              type="button"
              aria-label={flipped ? 'Show question' : 'Reveal answer'}
              onClick={() => setFlipped(!flipped)}
              className="block w-full h-80 cursor-pointer perspective-[1000px]"
            >

              <div
                className="relative w-full h-full transition-transform duration-700 transform-3d"
                style={{
                  transform: flipped
                    ? 'rotateY(180deg)'
                    : 'rotateY(0deg)'
                }}
              >

                {/* Front Side */}

                <div
                  aria-hidden={flipped}
                  className="absolute inset-0 bg-linear-to-br from-indigo-500 to-violet-700 text-white rounded-2xl flex flex-col items-center justify-center p-8 backface-hidden"
                >

                  <p className="text-indigo-200 text-sm font-semibold mb-5">
                    QUESTION
                  </p>

                  <h2 className="text-2xl font-bold text-center">

                    {cards[currentIndex].question}

                  </h2>

                  <p className="text-indigo-200 text-sm mt-8">
                    Click to reveal answer
                  </p>

                </div>


                {/* Back Side */}

                <div
                  aria-hidden={!flipped}
                  className="absolute inset-0 bg-linear-to-br from-emerald-500 to-teal-700 text-white rounded-2xl flex flex-col items-center justify-center p-8 backface-hidden transform-[rotateY(180deg)]"
                >

                  <p className="text-emerald-100 text-sm font-semibold mb-5">
                    ANSWER
                  </p>

                  <h2 className="text-xl font-semibold text-center">

                    {cards[currentIndex].answer}

                  </h2>

                  <p className="text-emerald-100 text-sm mt-8">
                    Click to see question
                  </p>

                </div>

              </div>

            </button>


            {/* Navigation Buttons */}

            <div className="flex items-center justify-between gap-3 mt-6">

              <button
                type="button"
                onClick={previousCard}
                disabled={currentIndex === 0}
                className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >

                <ChevronLeft size={20} />

                Previous

              </button>


              <button
                type="button"
                onClick={() => setFlipped(!flipped)}
                className="bg-indigo-600 text-white rounded-xl px-4 py-3 flex items-center gap-2 cursor-pointer"
              >

                <RotateCcw size={18} />

                Flip

              </button>


              <button
                type="button"
                onClick={nextCard}
                disabled={currentIndex === cards.length - 1}
                className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >

                Next

                <ChevronRight size={20} />

              </button>

            </div>


            {/* Mastered Button */}

            <button
              type="button"
              onClick={markMastered}
              className={`w-full mt-5 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                mastered.includes(currentIndex)
                  ? 'bg-green-100 text-green-700'
                  : 'bg-green-600 text-white'
              }`}
            >

              <CheckCircle size={20} />

              {mastered.includes(currentIndex)
                ? 'Mastered — Undo'
                : 'Mark as Mastered'}

            </button>


            <button
              type="button"
              onClick={resetCards}
              className="flex items-center justify-center gap-2 mx-auto mt-5 text-sm text-gray-500 hover:text-indigo-600 cursor-pointer"
            >

              <RotateCcw size={16} />

              Reset Study Session

            </button>

          </div>


          {/* Completion Message */}

          {progress === 100 && (

            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center">

              <CheckCircle
                size={45}
                className="text-green-600 mx-auto mb-3"
              />

              <h2 className="text-xl font-bold text-green-700">
                Congratulations!
              </h2>

              <p className="text-green-600 mt-2">
                You have mastered all flashcards.
              </p>

            </div>

          )}

        </section>

      )}


      {/* Empty State */}

      {cards.length === 0 && (

        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center">

          <Layers
            size={55}
            className="text-indigo-300 mx-auto mb-4"
          />

          <h2 className="text-xl font-bold">
            Your flashcards are waiting
          </h2>

          <p className="text-gray-500 mt-2">
            Select a topic and generate your flashcards.
          </p>

        </div>

      )}

    </div>

  )

}

export default Flashcards
