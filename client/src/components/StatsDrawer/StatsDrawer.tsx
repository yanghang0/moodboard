import { useMemo, useState } from 'react'
import { WordCloud } from '../WordCloud/WordCloud'
import type { Note } from '@/stores/boardStore'

interface StatsDrawerProps {
  isOpen: boolean
  onClose: () => void
  notes: Note[]
  selectedKeyword: string | null
  onKeywordSelect: (keyword: string | null) => void
}

type TimeRange = 'week' | 'month' | 'all'

export function StatsDrawer({
  isOpen,
  onClose,
  notes,
  selectedKeyword,
  onKeywordSelect,
}: StatsDrawerProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>('week')

  const filteredNotes = useMemo(() => {
    const now = new Date()
    const startOfWeek = new Date(now)
    startOfWeek.setDate(now.getDate() - now.getDay())
    startOfWeek.setHours(0, 0, 0, 0)

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    return notes.filter((note) => {
      const created = new Date(note.createdAt)
      switch (timeRange) {
        case 'week':
          return created >= startOfWeek
        case 'month':
          return created >= startOfMonth
        default:
          return true
      }
    })
  }, [notes, timeRange])

  const wordCounts = useMemo(() => {
    const counts: Record<string, { count: number; color?: Note['color'] }> = {}
    for (const note of filteredNotes) {
      for (const keyword of note.keywords) {
        if (!counts[keyword]) {
          counts[keyword] = { count: 0, color: note.color }
        }
        counts[keyword].count++
      }
    }
    return Object.entries(counts).map(([text, data]) => ({
      text,
      value: data.count,
      color: data.color,
    }))
  }, [filteredNotes])

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/10 z-20"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-full w-80 bg-paper-50 shadow-xl z-30 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-paper-200">
          <h2 className="font-serif text-lg">关键词统计</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-paper-100 flex items-center justify-center"
          >
            ×
          </button>
        </div>

        {/* Tab */}
        <div className="flex border-b border-paper-200">
          {(['week', 'month', 'all'] as TimeRange[]).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`flex-1 py-2 text-sm ${
                timeRange === range
                  ? 'text-note-coral border-b-2 border-note-coral'
                  : 'text-paper-500'
              }`}
            >
              {range === 'week' ? '本周' : range === 'month' ? '本月' : '全部'}
            </button>
          ))}
        </div>

        {/* Stats */}
        <div className="p-4">
          <div className="text-sm text-paper-500 mb-2">
            共 {filteredNotes.length} 条便签，{wordCounts.length} 个关键词
          </div>

          <div className="h-64 border border-paper-200 rounded-lg bg-white/50">
            <WordCloud
              words={wordCounts}
              onWordClick={onKeywordSelect}
              selectedWord={selectedKeyword}
            />
          </div>

          {selectedKeyword && (
            <button
              onClick={() => onKeywordSelect(null)}
              className="mt-3 text-sm text-note-coral hover:underline"
            >
              清除筛选
            </button>
          )}
        </div>
      </div>
    </>
  )
}
