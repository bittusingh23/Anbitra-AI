
import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import {
  Bot,
  User,
  Copy,
  Check
} from 'lucide-react'


function ChatMessage({ message }) {

  const [copied, setCopied] = useState(false)

  const isUser = message.role === 'user'


  const copyMessage = async () => {

    try {

      await navigator.clipboard.writeText(message.content)

      setCopied(true)

      setTimeout(() => setCopied(false), 2000)

    } catch (error) {

      console.error('Copy failed:', error)

    }

  }


  return (

    <div className={`flex items-start gap-3 ${
      isUser ? 'justify-end' : 'justify-start'
    }`}>

      {!isUser && (

        <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl shrink-0">

          <Bot size={22} />

        </div>

      )}


      <div className={`max-w-[85%] min-w-0 ${
        isUser ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-800'
      } rounded-2xl p-4 md:p-5`}>

        <p className="text-xs font-semibold mb-2">

          {isUser ? 'You' : 'Anbitra AI'}

        </p>


        <div className="text-sm leading-relaxed wrap-break-word">

          {isUser ? (

            <p className="whitespace-pre-wrap">
              {message.content}
            </p>

          ) : (

            <ReactMarkdown

              remarkPlugins={[remarkGfm]}

              components={{

                h1: ({ children }) => (
                  <h1 className="text-xl font-bold my-3">
                    {children}
                  </h1>
                ),

                h2: ({ children }) => (
                  <h2 className="text-lg font-bold my-3">
                    {children}
                  </h2>
                ),

                h3: ({ children }) => (
                  <h3 className="font-bold my-2">
                    {children}
                  </h3>
                ),

                p: ({ children }) => (
                  <p className="mb-3 last:mb-0">
                    {children}
                  </p>
                ),

                ul: ({ children }) => (
                  <ul className="list-disc pl-6 my-3">
                    {children}
                  </ul>
                ),

                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 my-3">
                    {children}
                  </ol>
                ),

                pre: ({ children }) => (
                  <pre className="bg-gray-900 text-gray-100 rounded-xl p-4 my-4 overflow-x-auto">
                    {children}
                  </pre>
                ),

                code: ({ children, className }) => (
                  <code className={className || 'font-mono text-sm'}>
                    {children}
                  </code>
                ),

                table: ({ children }) => (
                  <div className="overflow-x-auto my-4">
                    <table className="w-full border-collapse">
                      {children}
                    </table>
                  </div>
                ),

                th: ({ children }) => (
                  <th className="border border-gray-200 bg-gray-100 p-2 text-left">
                    {children}
                  </th>
                ),

                td: ({ children }) => (
                  <td className="border border-gray-200 p-2">
                    {children}
                  </td>
                )

              }}

            >

              {message.content}

            </ReactMarkdown>

          )}

        </div>


        {!isUser && (

          <button

            type="button"

            onClick={copyMessage}

            className="flex items-center gap-2 text-xs text-gray-500 hover:text-indigo-600 mt-4 cursor-pointer"

          >

            {copied ? <Check size={15} /> : <Copy size={15} />}

            {copied ? 'Copied' : 'Copy response'}

          </button>

        )}

      </div>


      {isUser && (

        <div className="bg-gray-200 text-gray-700 p-3 rounded-xl shrink-0">

          <User size={22} />

        </div>

      )}

    </div>

  )

}

export default ChatMessage
