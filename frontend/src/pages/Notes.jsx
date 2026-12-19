import { api, ai } from '../services/api'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import {
  NotebookPen,
  Sparkles,
  BrainCircuit,
  Copy,
  Download,
  Bookmark,
  Trash2,
  Check,
  FileText
} from 'lucide-react'


// Temporary Study Notes

const sampleNotes = {

  python: `## Introduction

Python is a high-level, interpreted, general-purpose programming language.

## Key Features

- Simple and readable syntax
- Object-oriented programming
- Dynamic typing
- Extensive library support
- Cross-platform compatibility

## Python Example

\`\`\`python
def greet(name):
    return f"Hello, {name}"

print(greet("Bittu"))
\`\`\`

## Applications

- Artificial Intelligence
- Machine Learning
- Backend Development
- Data Science
- Automation

## Summary

Python is a versatile programming language used in modern software development.`,

  'machine learning': `## Introduction

Machine Learning is a branch of Artificial Intelligence that enables computers to learn patterns from data.

## Types of Machine Learning

| Type | Description |
| --- | --- |
| Supervised | Learning from labeled data |
| Unsupervised | Discovering hidden patterns |
| Reinforcement | Learning through rewards |

## Machine Learning Workflow

1. Collect data
2. Clean and preprocess data
3. Select an algorithm
4. Train the model
5. Evaluate performance
6. Deploy the model

## Popular Libraries

- NumPy
- Pandas
- Scikit-learn
- TensorFlow
- PyTorch

## Applications

- Recommendation systems
- Fraud detection
- Image classification
- Predictive analytics`,

  fastapi: `## Introduction

FastAPI is a modern Python framework used to build web APIs.

## Key Features

- High performance
- Automatic API documentation
- Pydantic data validation
- Asynchronous programming support
- Type hints

## Example

\`\`\`python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Hello World"}
\`\`\`

## Run the Application

\`\`\`bash
uvicorn main:app --reload
\`\`\`

## Applications

- REST APIs
- AI model deployment
- Backend development
- Microservices`,

  sql: `## Introduction

SQL stands for Structured Query Language.

It is used to interact with relational databases.

## SQL Commands

| Command | Purpose |
| --- | --- |
| SELECT | Retrieve data |
| INSERT | Add records |
| UPDATE | Modify records |
| DELETE | Remove records |
| CREATE | Create database objects |

## Example

\`\`\`sql
SELECT * FROM students
WHERE marks > 80;
\`\`\`

## Important Concepts

- Primary Key
- Foreign Key
- Joins
- Normalization
- Transactions

## Popular Databases

- PostgreSQL
- MySQL
- SQLite`

}


function Notes() {

  const [topic, setTopic] = useState('')
  const [noteType, setNoteType] = useState('Detailed Notes')
  const [level, setLevel] = useState('Beginner')
  const [language, setLanguage] = useState('English')

  const [notes, setNotes] = useState(null)
  const [savedNotes, setSavedNotes] = useState([])
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')


  // Generate Temporary Notes

  const generateNotes = async (e) => {

    e.preventDefault()

    const cleanTopic = topic.trim()

    if (!cleanTopic) return

    let content; try { content=await ai('notes',cleanTopic,{level,language,noteType}); } catch(error){setMessage(error.message);return;}

    if (!content) {

      setMessage(
        'Demo notes are available for Python, Machine Learning, FastAPI and SQL. Custom topics require AI integration.'
      )

      return

    }

    const newNote = {

      id: crypto.randomUUID(),

      title: cleanTopic,

      type: noteType,

      level,

      language,

      content,

      createdAt: new Date().toLocaleDateString()

    }

    setNotes(newNote)
    setCopied(false)
    setMessage('')

  }


  // Copy Notes

  const copyNotes = async () => {

    if (!notes) return

    try {

      await navigator.clipboard.writeText(
        `# ${notes.title}\n\n${notes.content}`
      )

      setCopied(true)

      setTimeout(() => setCopied(false), 2000)

    } catch {

      setMessage('Unable to copy notes.')

    }

  }


  // Download Notes

  const downloadNotes = () => {

    if (!notes) return

    const content = `# ${notes.title}\n\n${notes.content}`

    const blob = new Blob(
      [content],
      { type: 'text/markdown;charset=utf-8' }
    )

    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = url

    link.download =
      notes.title.replace(/[^a-zA-Z0-9]+/g, '-') + '.md'

    document.body.appendChild(link)

    link.click()

    link.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)

  }


  // Save Notes

  const saveNotes = () => {

    if (!notes) return

    if (savedNotes.some((item) => item.id === notes.id)) {

      setMessage('These notes are already saved.')

      return

    }

    setSavedNotes((previous) => [
      notes,
      ...previous
    ])

    setMessage('Notes saved for this session.')

  }


  // Delete Saved Notes

  const deleteNotes = (id) => {

    setSavedNotes((previous) =>

      previous.filter((item) => item.id !== id)

    )

    setMessage('Saved note deleted.')

  }


  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          AI Notes Generator
        </h1>

        <p className="text-gray-500 mt-2">
          Create structured study notes and simplify complex topics.
        </p>

      </div>


      {/* Welcome Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-8 text-white">

        <div className="flex items-center gap-5">

          <div className="bg-white/20 rounded-2xl p-4">

            <NotebookPen size={40} />

          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Study Smarter with AI
            </h2>

            <p className="text-indigo-100 mt-2">
              Transform complex concepts into organized study notes.
            </p>

          </div>

        </div>

      </section>


      {/* Notes Generator */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8">

        <div className="flex items-center gap-3 mb-6">

          <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">

            <BrainCircuit size={26} />

          </div>

          <h2 className="text-xl font-bold">
            Generate Study Notes
          </h2>

        </div>


        <form
          onSubmit={generateNotes}
          className="space-y-6"
        >

          {/* Topic Input */}

          <div>

            <label
              htmlFor="topic"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Enter Topic
            </label>

            <input
              id="topic"
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Python, Machine Learning, FastAPI"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none focus:ring-2 focus:ring-indigo-500"
            />

          </div>


          {/* Note Preferences */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            <div>

              <label
                htmlFor="noteType"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Note Type
              </label>

              <select
                id="noteType"
                value={noteType}
                onChange={(e) => setNoteType(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none"
              >

                <option>Detailed Notes</option>

                <option>Short Notes</option>

                <option>Exam Notes</option>

              </select>

            </div>


            <div>

              <label
                htmlFor="level"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Difficulty Level
              </label>

              <select
                id="level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none"
              >

                <option>Beginner</option>

                <option>Intermediate</option>

                <option>Advanced</option>

              </select>

            </div>


            <div>

              <label
                htmlFor="language"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Language
              </label>

              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 outline-none"
              >

                <option>English</option>

                <option>Hindi</option>

                <option>Hinglish</option>

              </select>

            </div>

          </div>


          {/* Generate Button */}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-4 font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >

            <Sparkles size={20} />

            Generate Notes

          </button>


          <p className="text-xs text-gray-500 text-center">

            AI-generated notes — preferences are sent to the model,
            and generated content may contain errors.

          </p>

        </form>

      </section>


      {/* Status Message */}

      {message && (

        <div
          role="status"
          className="bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl p-4"
        >

          {message}

        </div>

      )}


      {/* Generated Notes */}

      {notes && (

        <section className="bg-white border border-gray-200 rounded-2xl overflow-hidden">

          {/* Notes Header */}

          <div className="p-6 border-b border-gray-200">

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>

                <h2 className="text-2xl font-bold text-gray-900 capitalize">

                  {notes.title}

                </h2>

                <p className="text-sm text-gray-500 mt-2">

                  Requested: {notes.type} · {notes.level} · {notes.language}

                </p>

              </div>


              {/* Action Buttons */}

              <div className="flex flex-wrap gap-2">

                <button
                  type="button"
                  onClick={copyNotes}
                  className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 text-sm hover:bg-gray-100 cursor-pointer"
                >

                  {copied
                    ? <Check size={17} />
                    : <Copy size={17} />
                  }

                  {copied ? 'Copied' : 'Copy'}

                </button>


                <button
                  type="button"
                  onClick={downloadNotes}
                  className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 text-sm hover:bg-gray-100 cursor-pointer"
                >

                  <Download size={17} />

                  Download

                </button>


                <button
                  type="button"
                  onClick={saveNotes}
                  className="flex items-center gap-2 bg-indigo-600 text-white rounded-xl px-4 py-2.5 text-sm cursor-pointer"
                >

                  <Bookmark size={17} />

                  Save

                </button>

              </div>

            </div>

          </div>


          {/* Markdown Content */}

          <div className="p-6 md:p-8 text-gray-700 leading-relaxed">

            <ReactMarkdown

              remarkPlugins={[remarkGfm]}

              components={{

                h2: ({ children }) => (

                  <h2 className="text-xl font-bold text-indigo-700 mt-6 mb-3">

                    {children}

                  </h2>

                ),

                h3: ({ children }) => (

                  <h3 className="text-lg font-semibold mt-4 mb-2">

                    {children}

                  </h3>

                ),

                p: ({ children }) => (

                  <p className="mb-4">

                    {children}

                  </p>

                ),

                ul: ({ children }) => (

                  <ul className="list-disc pl-6 space-y-2 mb-5">

                    {children}

                  </ul>

                ),

                ol: ({ children }) => (

                  <ol className="list-decimal pl-6 space-y-2 mb-5">

                    {children}

                  </ol>

                ),

                pre: ({ children }) => (

                  <pre className="bg-gray-900 text-gray-100 rounded-xl p-5 my-5 overflow-x-auto">

                    {children}

                  </pre>

                ),

                table: ({ children }) => (

                  <div className="overflow-x-auto my-5">

                    <table className="w-full border-collapse">

                      {children}

                    </table>

                  </div>

                ),

                th: ({ children }) => (

                  <th className="bg-indigo-50 border border-gray-200 p-3 text-left">

                    {children}

                  </th>

                ),

                td: ({ children }) => (

                  <td className="border border-gray-200 p-3">

                    {children}

                  </td>

                )

              }}

            >

              {notes.content}

            </ReactMarkdown>

          </div>

        </section>

      )}


      {/* Empty State */}

      {!notes && (

        <div className="bg-white border border-dashed border-gray-300 rounded-2xl p-12 text-center">

          <NotebookPen
            size={55}
            className="text-indigo-300 mx-auto mb-4"
          />

          <h2 className="text-xl font-bold">
            Your study notes are waiting
          </h2>

          <p className="text-gray-500 mt-2">
            Enter a topic to generate your notes.
          </p>

        </div>

      )}


      {/* Saved Notes */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Bookmark className="text-indigo-600" />

          <h2 className="text-xl font-bold">
            Saved Notes ({savedNotes.length})
          </h2>

        </div>


        {savedNotes.length === 0 ? (

          <p className="text-gray-500 text-sm">
            You haven't saved any notes yet.
          </p>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

            {savedNotes.map((item) => (

              <article
                key={item.id}
                className="border border-gray-200 rounded-xl p-5"
              >

                <FileText
                  size={30}
                  className="text-indigo-600 mb-3"
                />

                <h3 className="font-bold capitalize">

                  {item.title}

                </h3>

                <p className="text-xs text-gray-500 mt-2">

                  {item.type} · {item.createdAt}

                </p>


                <div className="flex items-center justify-between mt-5">

                  <button
                    type="button"
                    onClick={() => {
                      setNotes(item)
                      setCopied(false)
                      setMessage('')
                    }}
                    className="text-indigo-600 font-semibold text-sm cursor-pointer"
                  >

                    Open Notes

                  </button>


                  <button
                    type="button"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => deleteNotes(item.id)}
                    className="text-red-500 hover:text-red-700 cursor-pointer"
                  >

                    <Trash2 size={18} />

                  </button>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </div>

  )

}

export default Notes
