import { useState } from 'react'
import { cn, COLOR_MAP, type NoteColor } from '@/lib/utils'
import type { Note } from '@/stores/boardStore'

interface NoteCardProps {
  note: Note
  isHighlighted: boolean
  isDimmed: boolean
  onDelete: (id: string) => void
}

export function NoteCard({ note, isHighlighted, isDimmed, onDelete }: NoteCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const hasError = note.status === 'failed'
  const isPending = note.status === 'pending'

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsFlipped(!isFlipped)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('确定删除这条便签？')) {
      onDelete(note.id)
    }
  }

  return (
    <div
      className={cn(
        'note-card absolute w-48 h-48 cursor-pointer',
        isHighlighted && 'ring-2 ring-note-coral ring-offset-2',
        isDimmed && 'opacity-30'
      )}
      style={{
        left: `${note.position.x * 100}%`,
        top: `${note.position.y * 100}%`,
        transform: `rotate(${note.rotation}deg)`,
        backgroundColor: COLOR_MAP[note.color],
      }}
    >
      <div className={cn('flip-container w-full h-full', isFlipped && 'flipped')}>
        <div className="flipper w-full h-full">
          {/* Front */}
          <div className="front rounded-lg shadow-note p-3 flex flex-col">
            <div
              className="absolute top-2 left-2 w-3 h-3 rounded-full opacity-50"
              style={{ backgroundColor: COLOR_MAP[note.color] }}
            />

            {hasError && (
              <div className="absolute inset-0 bg-paper-100/80 rounded-lg flex flex-col items-center justify-center gap-2">
                <span className="text-red-500 text-sm">分析失败</span>
                <span className="text-xs text-paper-500">点击重新分析</span>
              </div>
            )}

            {isPending && (
              <div className="absolute inset-0 bg-paper-100/80 rounded-lg flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-paper-300 border-t-note-coral rounded-full animate-spin" />
              </div>
            )}

            {note.type === 'image' ? (
              <img
                src={`data:image/jpeg;base64,${note.content}`}
                alt="便签图片"
                className="w-full h-full object-cover rounded"
              />
            ) : (
              <p className="font-hand text-lg text-paper-800 line-clamp-4 mt-4">
                {note.content}
              </p>
            )}

            {/* Flip hint */}
            {!hasError && !isPending && (
              <button
                onClick={handleFlip}
                className="absolute bottom-2 right-2 w-6 h-6 rounded-full bg-white/60 flex items-center justify-center text-paper-500 hover:bg-white hover:text-note-coral transition-all"
              >
                ↻
              </button>
            )}
          </div>

          {/* Back */}
          <div
            className="back rounded-lg shadow-note p-3 flex flex-col items-center justify-center"
            style={{ backgroundColor: COLOR_MAP[note.color] }}
          >
            <div className="text-xs text-paper-700 mb-2 font-serif">关键词</div>
            <div className="flex flex-wrap gap-1 justify-center">
              {note.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-white/70 rounded-full text-sm font-hand text-paper-800"
                >
                  {kw}
                </span>
              ))}
            </div>

            <div className="absolute top-2 right-2 flex gap-1">
              <button
                onClick={handleFlip}
                className="w-5 h-5 rounded-full bg-white/60 flex items-center justify-center text-paper-500 hover:bg-white"
              >
                ↺
              </button>
              <button
                onClick={handleDelete}
                className="w-5 h-5 rounded-full bg-white/60 flex items-center justify-center text-red-400 hover:bg-white hover:text-red-500"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
