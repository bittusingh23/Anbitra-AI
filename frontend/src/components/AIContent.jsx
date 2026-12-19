import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Copy, Check, Code2 } from 'lucide-react'

import './AIContent.css'


function CodeBlock({ children }) {

  const [copied, setCopied] = useState(false)

  const codeElement = children
  const language =
    codeElement?.props?.className?.match(/language-([\w-]+)/)?.[1]
    || 'text'

  const code = String(
    codeElement?.props?.children || ''
  ).replace(/\n$/, '')

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="anbitra-code">

      <div className="anbitra-code-header">

        <span>
          <Code2 size={16} />
          {language.toUpperCase()}
        </span>

        <button type="button" onClick={copyCode}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copied' : 'Copy code'}
        </button>

      </div>

      <SyntaxHighlighter
        language={language}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          padding: '20px',
          background: '#111827',
          fontSize: '13px'
        }}
        wrapLongLines={false}
      >
        {code}
      </SyntaxHighlighter>

    </div>
  )
}


export default function AIContent({ content }) {

  return (
    <div className="anbitra-content">

      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ children }) => (
            <CodeBlock>{children}</CodeBlock>
          ),

          table: ({ node, ...props }) => (
            <div className="anbitra-table-wrapper">
              <table {...props} />
            </div>
          ),

          a: ({ node, ...props }) => (
            <a
              {...props}
              target="_blank"
              rel="noopener noreferrer"
            />
          )
        }}
      >
        {typeof content === 'string' ? content : ''}
      </ReactMarkdown>

    </div>
  )
}
