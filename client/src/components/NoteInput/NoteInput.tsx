import { useState, useEffect, useRef } from 'react'

interface NoteInputProps {
  isOpen: boolean
  position: { x: number; y: number }
  onClose: () => void
  onSubmit: (content: string) => void
}

export function NoteInput({ isOpen, position, onClose, onSubmit }: NoteInputProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown)
    }
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = () => {
    if (value.trim()) {
      onSubmit(value.trim())
      setValue('')
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-paper-50 rounded-xl p-4 w-80 shadow-note animate-[note-fall_0.3s_ease-out]">
        <textarea
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              handleSubmit()
            }
          }}
          placeholder="写下你的想法..."
          className="w-full h-32 p-2 rounded-lg bg-white/50 border border-paper-200 resize-none font-hand text-lg focus:outline-none focus:border-note-coral"
        />
        <div className="flex justify-end gap-2 mt-2">
          <button
            onClick={onClose}
            className="px-3 py-1 text-paper-300 hover:text-paper-500"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!value.trim()}
            className="px-4 py-1 rounded-lg bg-note-coral text-white disabled:opacity-50"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  )
}
