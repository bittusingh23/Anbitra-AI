import { api, ai } from '../services/api'

import { useState, useRef, useEffect } from 'react'

import {
  FileText,
  UploadCloud,
  Trash2,
  Bot,
  Send,
  BrainCircuit,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react'

import ChatMessage from '../components/ChatMessage'


const MAX_FILE_SIZE = 20 * 1024 * 1024


function PDFAssistant() {

  const [documents, setDocuments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [conversations, setConversations] = useState({})
  const [input, setInput] = useState('')
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('')

  const fileInputRef = useRef(null)
  const messagesEndRef = useRef(null)

  const selectedDocument = documents.find(
    (doc) => doc.id === selectedId
  )

  const messages = conversations[selectedId] || []


  // Automatically scroll to the latest message

  useEffect(() => {

    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    })

  }, [conversations, selectedId])


  // Format File Size

  const formatSize = (bytes) => {

    if (bytes < 1024) {
      return `${bytes} B`
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`

  }


  // Select PDF Files

  const handleFiles = (files) => {

    const validFiles = []
    const errors = []

    Array.from(files).forEach((file) => {

      if (!file.name.toLowerCase().endsWith('.pdf')) {

        errors.push(`${file.name}: Only PDF files are allowed.`)

        return

      }

      if (file.size > MAX_FILE_SIZE) {

        errors.push(`${file.name}: Maximum file size is 20 MB.`)

        return

      }

      if (file.size === 0) {

        errors.push(`${file.name}: File is empty.`)

        return

      }

      const duplicate = [...documents, ...validFiles].some(
        (doc) =>
          doc.name === file.name &&
          doc.size === file.size &&
          doc.lastModified === file.lastModified
      )

      if (duplicate) {

        errors.push(`${file.name}: File already selected.`)

        return

      }

      validFiles.push({

        id: crypto.randomUUID(),

        name: file.name,

        size: file.size,

        lastModified: file.lastModified,

        file,

        createdAt: new Date().toLocaleDateString()

      })

    })


    if (validFiles.length > 0) {

      setDocuments((previous) => [
        ...previous,
        ...validFiles
      ])

      if (!selectedId) {

        setSelectedId(validFiles[0].id)

      }

    }

    setMessage(errors.join(' '))

  }


  // Drag and Drop

  const handleDrop = (e) => {

    e.preventDefault()

    setDragging(false)

    handleFiles(e.dataTransfer.files)

  }


  // Delete Document

  const deleteDocument = (id) => {

    const remaining = documents.filter(
      (doc) => doc.id !== id
    )

    setDocuments(remaining)

    setConversations((previous) => {

      const updated = { ...previous }

      delete updated[id]

      return updated

    })

    if (selectedId === id) {

      setSelectedId(remaining[0]?.id || null)

      setInput('')

    }

  }


  // Send Document Question

  const sendMessage = async () => {
    const question=input.trim(); if(!question || !selectedDocument)return;
    const id=selectedId; const userMessage={id:crypto.randomUUID(),role:'user',content:question};
    setInput(''); setConversations(p=>({...p,[id]:[...(p[id]||[]),userMessage]}));
    const form=new FormData();form.append('file',selectedDocument.file);form.append('question',question);
    let content;try{content=(await api('/api/documents/ask',form)).result;}catch(error){content=error.message;}
    setConversations(p=>({...p,[id]:[...(p[id]||[]),{id:crypto.randomUUID(),role:'assistant',content}]}));
  }


  // Clear Current Conversation

  const clearChat = () => {

    if (!selectedId) return

    setConversations((previous) => ({

      ...previous,

      [selectedId]: []

    }))

  }


  return (

    <div className="space-y-8">

      {/* Page Heading */}

      <div>

        <h1 className="text-3xl font-bold text-gray-900">
          AI PDF Assistant
        </h1>

        <p className="text-gray-500 mt-2">
          Interact with your documents and study materials.
        </p>

      </div>


      {/* Welcome Banner */}

      <section className="bg-linear-to-r from-indigo-600 to-violet-700 rounded-2xl p-8 text-white">

        <div className="flex items-center gap-5">

          <div className="bg-white/20 rounded-2xl p-4">

            <BrainCircuit size={40} />

          </div>

          <div>

            <h2 className="text-2xl font-bold">
              Chat with your Documents
            </h2>

            <p className="text-indigo-100 mt-2">
              Retrieval-Augmented Generation — RAG
            </p>

          </div>

        </div>

      </section>


      {/* Demo Mode Notice */}

      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4">

        <AlertCircle size={20} className="shrink-0" />

        <p className="text-sm">
          PDF text is retrieved when you ask a question. Scanned PDFs require OCR.
        </p>

      </div>


      {/* Upload Section */}

      <section className="bg-white border border-gray-200 rounded-2xl p-6">

        <h2 className="text-xl font-bold mb-5">
          Upload Documents
        </h2>

        <div

          onDragOver={(e) => {

            e.preventDefault()

            setDragging(true)

          }}

          onDragLeave={() => setDragging(false)}

          onDrop={handleDrop}

          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors ${
            dragging
              ? 'border-indigo-600 bg-indigo-100'
              : 'border-indigo-200 bg-indigo-50/40'
          }`}

        >

          <UploadCloud
            size={55}
            className="text-indigo-500 mx-auto mb-4"
          />

          <h3 className="text-lg font-bold">
            Drag & Drop your PDF files
          </h3>

          <p className="text-gray-500 text-sm mt-2">
            PDF files only — maximum 20 MB per file
          </p>


          <input

            ref={fileInputRef}

            type="file"

            accept=".pdf,application/pdf"

            multiple

            className="hidden"

            onChange={(e) => {

              handleFiles(e.target.files)

              e.target.value = ''

            }}

          />


          <button

            type="button"

            onClick={() => fileInputRef.current?.click()}

            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl mt-5 font-semibold cursor-pointer"

          >

            Browse Files

          </button>

        </div>


        {message && (

          <div
            role="alert"
            className="flex items-start gap-3 bg-red-50 text-red-700 rounded-xl p-4 mt-4"
          >

            <AlertCircle size={20} className="shrink-0" />

            <p className="flex-1 text-sm">
              {message}
            </p>

            <button
              aria-label="Dismiss message"
              onClick={() => setMessage('')}
              className="cursor-pointer"
            >

              <X size={18} />

            </button>

          </div>

        )}

      </section>


      {/* Documents and Chat */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">


        {/* Document List */}

        <section className="bg-white border border-gray-200 rounded-2xl p-5 xl:col-span-1">

          <div className="flex items-center gap-2 mb-5">

            <FileText className="text-indigo-600" />

            <h2 className="text-lg font-bold">
              Your Documents ({documents.length})
            </h2>

          </div>


          {documents.length === 0 ? (

            <div className="text-center py-10">

              <FileText
                size={45}
                className="text-gray-300 mx-auto mb-3"
              />

              <p className="text-gray-500 text-sm">
                No documents selected.
              </p>

            </div>

          ) : (

            <div className="space-y-3">

              {documents.map((doc) => (

                <div

                  key={doc.id}

                  className={`flex items-center gap-3 border rounded-xl p-3 ${
                    selectedId === doc.id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200'
                  }`}

                >

                  <button

                    type="button"

                    onClick={() => {

                      setSelectedId(doc.id)

                      setInput('')

                    }}

                    className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"

                  >

                    <div className="bg-red-100 text-red-600 rounded-lg p-2">

                      <FileText size={24} />

                    </div>


                    <div className="flex-1 min-w-0">

                      <h3
                        title={doc.name}
                        className="text-sm font-semibold truncate"
                      >

                        {doc.name}

                      </h3>

                      <p className="text-xs text-gray-500 mt-1">

                        {formatSize(doc.size)}

                      </p>

                      <p className="flex items-center gap-1 text-xs text-green-600 mt-1">

                        <CheckCircle size={12} />

                        Selected locally

                      </p>

                    </div>

                  </button>


                  <button

                    type="button"

                    aria-label={`Remove ${doc.name}`}

                    onClick={() => deleteDocument(doc.id)}

                    className="text-gray-400 hover:text-red-600 cursor-pointer"

                  >

                    <Trash2 size={18} />

                  </button>

                </div>

              ))}

            </div>

          )}

        </section>


        {/* Chat Section */}

        <section className="bg-white border border-gray-200 rounded-2xl xl:col-span-2 flex flex-col h-162.5 overflow-hidden">


          {/* Chat Header */}

          <div className="flex items-center justify-between gap-3 p-5 border-b border-gray-200">

            <div className="flex items-center gap-3 min-w-0">

              <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">

                <Bot size={25} />

              </div>

              <div className="min-w-0">

                <h2 className="font-bold">
                  Document Chat
                </h2>

                <p className="text-xs text-gray-500 truncate">

                  {selectedDocument
                    ? selectedDocument.name
                    : 'Select a document to start'}

                </p>

              </div>

            </div>


            <button

              type="button"

              onClick={clearChat}

              disabled={!selectedDocument || messages.length === 0}

              className="text-gray-500 hover:text-red-600 disabled:opacity-40 cursor-pointer"

              title="Clear conversation"

              aria-label="Clear conversation"

            >

              <Trash2 size={20} />

            </button>

          </div>


          {/* Chat Messages */}

          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-gray-50">

            {messages.length === 0 ? (

              <div className="h-full flex flex-col items-center justify-center text-center">

                <MessageSquare
                  size={55}
                  className="text-indigo-300 mb-4"
                />

                <h3 className="text-xl font-bold">

                  {selectedDocument
                    ? 'Ask about your document'
                    : 'Select a PDF to get started'}

                </h3>

                <p className="text-sm text-gray-500 mt-3 max-w-sm">

                  Ask questions, request summaries or explore important concepts from your study materials.

                </p>


                {selectedDocument && (

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">

                    {[

                      'Summarize this document',

                      'Explain the key concepts',

                      'Generate important questions',

                      'Create revision notes'

                    ].map((suggestion) => (

                      <button

                        key={suggestion}

                        onClick={() => setInput(suggestion)}

                        className="bg-white border border-gray-200 rounded-xl p-3 text-sm text-gray-700 hover:border-indigo-500 hover:text-indigo-600 cursor-pointer"

                      >

                        {suggestion}

                      </button>

                    ))}

                  </div>

                )}

              </div>

            ) : (

              messages.map((item) => (

                <ChatMessage

                  key={item.id}

                  message={item}

                />

              ))

            )}

            <div ref={messagesEndRef} />

          </div>


          {/* Chat Input */}

          <form

            onSubmit={(e) => {

              e.preventDefault()

              sendMessage()

            }}

            className="border-t border-gray-200 p-4"

          >

            <div className="flex items-end gap-3">

              <textarea

                rows={2}

                value={input}

                disabled={!selectedDocument}

                onChange={(e) => setInput(e.target.value)}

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

                placeholder={
                  selectedDocument
                    ? 'Ask anything about your document...'
                    : 'Select a PDF first...'
                }

                className="flex-1 min-w-0 resize-none border border-gray-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"

              />


              <button

                type="submit"

                disabled={!input.trim() || !selectedDocument}

                className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"

                aria-label="Send question"

              >

                <Send size={22} />

              </button>

            </div>


            <p className="text-xs text-gray-400 text-center mt-3">

              Enter to send · Shift + Enter for new line

            </p>

          </form>

        </section>

      </div>

    </div>

  )

}

export default PDFAssistant
