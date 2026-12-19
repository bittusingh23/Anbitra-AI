import { api, ai } from '../services/api'

import { useState, useEffect, useRef } from 'react'

import {
  Bot,
  BrainCircuit,
  Plus,
  Send,
  MessageSquare,
  Trash2,
  Code2,
  Database,
  Bug,
  Sparkles,
  PanelLeft,
  X
} from 'lucide-react'

import ChatMessage from '../components/ChatMessage'


// Suggested Questions

const suggestions = [

  {
    title: 'Explain Python OOP',
    prompt: 'Explain object-oriented programming in Python with examples.',
    icon: Code2
  },

  {
    title: 'Learn Machine Learning',
    prompt: 'Explain machine learning for a beginner.',
    icon: BrainCircuit
  },

  {
    title: 'Understand SQL Joins',
    prompt: 'Explain different types of SQL joins with examples.',
    icon: Database
  },

  {
    title: 'Help me debug code',
    prompt: 'How can I debug errors in my Python code?',
    icon: Bug
  }

]


// Temporary demonstration responses

function getDemoResponse(question) {

  const text = question.toLowerCase()

  if (text.includes('python') && text.includes('object-oriented')) {

    return `## Object-Oriented Programming in Python

Object-oriented programming (OOP) is a programming approach based on classes and objects.

### Four pillars of OOP

- Encapsulation
- Inheritance
- Polymorphism
- Abstraction

### Python Example

\`\`\`python
class Student:

    def __init__(self, name):
        self.name = name

    def introduce(self):
        print(f"My name is {self.name}")

student = Student("Bittu")
student.introduce()
\`\`\`

**Output:**

\`\`\`text
My name is Bittu
\`\`\`

This is a demonstration response. The actual AI model will be connected through FastAPI.`

  }


  if (text.includes('machine learning')) {

    return `## What is Machine Learning?

Machine learning is a branch of artificial intelligence that enables computers to learn patterns from data.

### Main Types

| Type | Purpose |
| --- | --- |
| Supervised Learning | Learn from labeled data |
| Unsupervised Learning | Discover patterns |
| Reinforcement Learning | Learn through rewards |

### Learning Roadmap

1. Python
2. NumPy and Pandas
3. Mathematics and Statistics
4. Machine Learning Algorithms
5. Practical Projects

This is a predefined demonstration response, not a live AI-generated answer.`

  }


  if (text.includes('sql') && text.includes('join')) {

    return `## SQL Joins

SQL joins combine records from multiple tables using related columns.

- **INNER JOIN:** Returns matching records.
- **LEFT JOIN:** Returns all left-table records and matching right-table records.
- **RIGHT JOIN:** Returns all right-table records and matching left-table records.
- **FULL JOIN:** Returns records from both tables, including unmatched records.

### Example

\`\`\`sql
SELECT students.name, courses.title
FROM students
INNER JOIN courses
ON students.course_id = courses.id;
\`\`\`

This is a predefined demonstration response.`

  }


  return `## AI Tutor Preview

Your message has been received successfully.

The frontend chat interface is working, but the AI backend is not connected yet.

### Upcoming Integration

- FastAPI
- LLM API
- PostgreSQL conversation history
- Personalized student context
- RAG-based document assistance

Once the backend is connected, you will receive actual AI-generated responses.`

}


// Create a conversation

function createConversation() {

  return {

    id: crypto.randomUUID(),

    title: 'New Chat',

    messages: []

  }

}


function AITutor() {

  const [chats, setChats] = useState(() => [
    createConversation()
  ])

  const [activeId, setActiveId] = useState(null)

  const [input, setInput] = useState('')

  const [pendingIds, setPendingIds] = useState([])

  const [sidebarOpen, setSidebarOpen] = useState(false)

  const messagesEndRef = useRef(null)

  const timersRef = useRef([])


  const activeChat =
    chats.find((chat) => chat.id === activeId) ||
    chats[0]

  const messages = activeChat?.messages || []

  const isLoading = pendingIds.includes(activeChat?.id)


  // Automatically scroll to latest message

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({

      behavior: 'smooth',

      block: 'end'

    })

  }, [activeChat?.id, messages, isLoading])


  // Clean up pending timers

  useEffect(() => {

    return () => {

      timersRef.current.forEach(clearTimeout)

    }

  }, [])


  // Start a new conversation

  const newChat = () => {

    const chat = createConversation()

    setChats((previous) => [chat, ...previous])

    setActiveId(chat.id)

    setInput('')

    setSidebarOpen(false)

  }


  // Delete a conversation

  const deleteChat = (id) => {

    const remainingChats = chats.filter(
      (chat) => chat.id !== id
    )

    if (remainingChats.length === 0) {

      const chat = createConversation()

      setChats([chat])

      setActiveId(chat.id)

    } else {

      setChats(remainingChats)

      if (activeChat?.id === id) {

        setActiveId(remainingChats[0].id)

      }

    }

  }


  // Send a message

  const sendMessage = async (question = input) => {

    const text = question.trim()

    if (!text || isLoading || !activeChat) return

    const chatId = activeChat.id

    const userMessage = {

      id: crypto.randomUUID(),

      role: 'user',

      content: text

    }


    setChats((previous) =>

      previous.map((chat) =>

        chat.id === chatId

          ? {

              ...chat,

              title: chat.messages.length === 0
                ? text.slice(0, 35)
                : chat.title,

              messages: [...chat.messages, userMessage]

            }

          : chat

      )

    )


    setInput('')

    setPendingIds((previous) => [...previous, chatId])


    // Temporary simulated response

    let answer; try { answer = await ai('tutor',text,{history:activeChat.messages.slice(-12)}); } catch(error){answer = error.message;}
    {

      const assistantMessage = {

        id: crypto.randomUUID(),

        role: 'assistant',

        content: answer

      }


      setChats((previous) =>

        previous.map((chat) =>

          chat.id === chatId

            ? {

                ...chat,

                messages: [
                  ...chat.messages,
                  assistantMessage
                ]

              }

            : chat

        )

      )


      setPendingIds((previous) =>

        previous.filter((id) => id !== chatId)

      )

    }

  }


  return (

    <div className="space-y-6">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          AI Tutor
        </h1>

        <p className="text-gray-500 mt-2">
          Your personal AI-powered learning assistant.
        </p>

      </div>


      {/* Chat Application */}

      <section className="relative flex h-[75vh] min-h-112.5 bg-white border border-gray-200 rounded-2xl overflow-hidden">


        {/* Mobile Overlay */}

        {sidebarOpen && (

          <div

            className="absolute inset-0 bg-black/30 z-10 xl:hidden"

            onClick={() => setSidebarOpen(false)}

          />

        )}


        {/* Chat History Sidebar */}

        <aside className={`absolute xl:static z-20 h-full w-64 shrink-0 bg-gray-50 border-r border-gray-200 flex flex-col transition-transform
          ${
            sidebarOpen
              ? 'translate-x-0'
              : '-translate-x-full xl:translate-x-0'
          }`}>

          <div className="p-4 border-b border-gray-200">

            <div className="flex items-center justify-between mb-4">

              <h2 className="font-bold text-gray-900">
                Conversations
              </h2>

              <button

                type="button"

                aria-label="Close conversations"

                onClick={() => setSidebarOpen(false)}

                className="xl:hidden text-gray-500 cursor-pointer"

              >

                <X size={20} />

              </button>

            </div>


            <button

              type="button"

              onClick={newChat}

              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 flex items-center justify-center gap-2 font-semibold text-sm cursor-pointer"

            >

              <Plus size={19} />

              New Chat

            </button>

          </div>


          {/* Conversation History */}

          <div className="flex-1 overflow-y-auto p-3">

            <p className="text-xs font-semibold text-gray-400 px-2 mb-3">

              RECENT CHATS

            </p>


            <div className="space-y-2">

              {chats.map((chat) => (

                <div

                  key={chat.id}

                  className={`flex items-center gap-2 rounded-xl p-2
                    ${
                      activeChat?.id === chat.id
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}

                >

                  <button

                    type="button"

                    onClick={() => {

                      setActiveId(chat.id)

                      setInput('')

                      setSidebarOpen(false)

                    }}

                    className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"

                  >

                    <MessageSquare size={17} className="shrink-0" />

                    <span className="truncate text-sm">

                      {chat.title}

                    </span>

                  </button>


                  <button

                    type="button"

                    aria-label={`Delete ${chat.title}`}

                    onClick={() => deleteChat(chat.id)}

                    className="hover:text-red-500 cursor-pointer p-1"

                  >

                    <Trash2 size={15} />

                  </button>

                </div>

              ))}

            </div>

          </div>


          <div className="border-t border-gray-200 p-4 flex items-center gap-3">

            <Sparkles size={21} className="text-indigo-600" />

            <div>

              <p className="text-sm font-semibold">
                Anbitra AI
              </p>

              <p className="text-xs text-gray-500">
                Preview Mode
              </p>

            </div>

          </div>

        </aside>


        {/* Main Chat Area */}

        <div className="flex-1 min-w-0 flex flex-col">


          {/* Chat Header */}

          <header className="border-b border-gray-200 px-4 md:px-6 py-4 flex items-center gap-3">

            <button

              type="button"

              aria-label="Open conversations"

              onClick={() => setSidebarOpen(true)}

              className="xl:hidden text-gray-600 cursor-pointer"

            >

              <PanelLeft size={23} />

            </button>


            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">

              <Bot size={25} />

            </div>


            <div>

              <h2 className="font-bold text-gray-900">

                Anbitra AI

              </h2>

              <p className="text-xs text-gray-500">

                Live AI · Groq

              </p>

            </div>

          </header>


          {/* Messages Area */}

          <div className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">


            {/* Empty Chat */}

            {messages.length === 0 && (

              <div className="max-w-2xl mx-auto py-8">

                <div className="text-center">

                  <div className="inline-flex bg-indigo-100 text-indigo-600 p-5 rounded-3xl mb-5">

                    <BrainCircuit size={48} />

                  </div>


                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900">

                    What would you like to learn today?

                  </h2>


                  <p className="text-gray-500 mt-3">

                    Ask questions, explore concepts and improve your skills.

                  </p>

                </div>


                {/* Suggested Questions */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">

                  {suggestions.map((suggestion) => {

                    const Icon = suggestion.icon

                    return (

                      <button

                        type="button"

                        key={suggestion.title}

                        onClick={() => sendMessage(suggestion.prompt)}

                        className="bg-white border border-gray-200 rounded-xl p-5 text-left hover:border-indigo-400 hover:bg-indigo-50 transition cursor-pointer"

                      >

                        <Icon size={25} className="text-indigo-600 mb-3" />

                        <p className="font-semibold text-gray-800 text-sm">

                          {suggestion.title}

                        </p>

                      </button>

                    )

                  })}

                </div>

              </div>

            )}


            {/* Conversation Messages */}

            <div className="max-w-4xl mx-auto space-y-6">

              {messages.map((message) => (

                <ChatMessage

                  key={message.id}

                  message={message}

                />

              ))}


              {/* Loading Animation */}

              {isLoading && (

                <div className="flex items-center gap-3">

                  <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">

                    <Bot size={22} />

                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex gap-2">

                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" />

                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:150ms]" />

                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:300ms]" />

                  </div>

                </div>

              )}

              <div ref={messagesEndRef} />

            </div>

          </div>


          {/* Message Input */}

          <footer className="bg-white border-t border-gray-200 p-4">

            <form

              onSubmit={(e) => {

                e.preventDefault()

                sendMessage()

              }}

              className="max-w-4xl mx-auto"

            >

              <div className="flex items-end gap-3 border border-gray-300 rounded-2xl p-3 focus-within:border-indigo-500">

                <textarea

                  rows={2}

                  value={input}

                  aria-label="Message"

                  onChange={(e) => setInput(e.target.value)}

                  placeholder="Ask your AI Tutor anything..."

                  onKeyDown={(e) => {

                    if (

                      e.key === 'Enter' &&

                      !e.shiftKey &&

                      !e.nativeEvent.isComposing

                    ) {

                      e.preventDefault()

                      sendMessage()

                    }

                  }}

                  className="flex-1 min-w-0 resize-none outline-none text-sm p-2"

                />


                <button

                  type="submit"

                  aria-label="Send message"

                  disabled={!input.trim() || isLoading}

                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-3 rounded-xl transition cursor-pointer"

                >

                  <Send size={21} />

                </button>

              </div>

              <p className="text-xs text-gray-400 text-center mt-3">

                Preview mode — responses are predefined, not AI-generated.

              </p>

            </form>

          </footer>

        </div>

      </section>

    </div>

  )

}

export default AITutor
