"use client"

import { useEffect, useState } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import HardBreak from "@tiptap/extension-hard-break"
import Table from "@tiptap/extension-table"
import TableRow from "@tiptap/extension-table-row"
import TableCell from "@tiptap/extension-table-cell"
import TableHeader from "@tiptap/extension-table-header"
import Mathematics from "@tiptap-pro/extension-mathematics"

import "./styles.scss"
import EditorToolbar from "./toolbar/editor-toolbar"
import { marked } from "marked"

interface EditorProps {
  content: string
  placeholder?: string
  onChange: (value: string) => void
}

export default function Editor({ content, placeholder, onChange }: EditorProps) {
  // Initialize with empty content to avoid hydration issues
  const [initialContent, setInitialContent] = useState("")

  // Set up the editor with all required extensions
  const editor = useEditor({
    extensions: [
      StarterKit,
      HardBreak,
      Mathematics.configure({
        shouldRender: (state, pos, node) => {
          const $pos = state.doc.resolve(pos)
          return node.type.name === "text" && $pos.parent.type.name !== "codeBlock"
        },
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableCell,
      TableHeader,
    ],
    content: initialContent,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  // Set initial content after component mounts to avoid hydration issues
  useEffect(() => {
    setInitialContent(content)
  }, [])

  // Update editor content when content prop changes
  useEffect(() => {
    if (editor && content) {
      const html = marked.parse(content)
      if (html !== editor.getHTML()) {
        editor.commands.setContent(html)
      }
    }
  }, [content, editor])
  

  if (!editor) {
    return null
  }

  return (
    <div className="prose w-full max-w-none border bg-background border-black/20 dark:border-white/50 dark:prose-invert">
      <EditorToolbar editor={editor} />
      <div className="editor">
        <EditorContent editor={editor} placeholder={placeholder} />
      </div>
    </div>
  )
}
