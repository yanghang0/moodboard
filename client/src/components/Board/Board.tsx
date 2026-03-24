import { useState, useCallback, useRef, useEffect } from 'react'
import { useDropzone } from 'react-dropzone'
import { NoteCard } from '../Note/Note'
import { NoteInput } from '../NoteInput/NoteInput'
import { StatsDrawer } from '../StatsDrawer/StatsDrawer'
import { Settings, type ApiConfig } from '../Settings/Settings'
import { ToastContainer, type ToastData } from '../Toast/Toast'
import { useBoardStore, saveApiConfigToDB, loadApiConfig } from '@/stores/boardStore'
import { analyzeContent } from '@/lib/api'
import { getRandomColor, getRandomRotation, clamp } from '@/lib/utils'
import { nanoid } from 'nanoid'

export function Board() {
  const {
    notes,
    selectedKeyword,
    isDrawerOpen,
    isSettingsOpen,
    scale,
    addNote,
    updateNote,
    deleteNote,
    setSelectedKeyword,
    toggleDrawer,
    toggleSettings,
    setScale,
    loadNotes,
  } = useBoardStore()

  const [inputOpen, setInputOpen] = useState(false)
  const [inputPosition, setInputPosition] = useState({ x: 0.5, y: 0.5 })
  const [apiConfig, setApiConfig] = useState<ApiConfig | null>(null)
  const [toasts, setToasts] = useState<ToastData[]>([])

  const boardRef = useRef<HTMLDivElement>(null)

  // 添加 toast
  const addToast = (message: string, type: 'success' | 'error' | 'info') => {
    const id = nanoid()
    setToasts((prev) => [...prev, { id, message, type }])
  }

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  // 加载便签和 API 配置
  useEffect(() => {
    loadNotes()
    loadApiConfig().then((config) => {
      if (config) setApiConfig(config)
    })
  }, [loadNotes])

  // 图片压缩
  const compressImage = async (file: File): Promise<string> => {
    const { default: imageCompression } = await import('browser-image-compression')
    const options = {
      maxSizeMB: 2,
      maxWidthOrHeight: 800,
      useWebWorker: true,
    }
    const compressed = await imageCompression(file, options)
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1]
        resolve(base64)
      }
      reader.onerror = reject
      reader.readAsDataURL(compressed)
    })
  }

  // 拖拽上传
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      for (const file of acceptedFiles) {
        if (!file.type.startsWith('image/')) {
          addToast('只支持图片文件', 'error')
          continue
        }

        const position = {
          x: 0.2 + Math.random() * 0.6,
          y: 0.2 + Math.random() * 0.6,
        }

        // 先添加一个 pending 状态的便签
        addNote({
          type: 'image',
          content: '',
          keywords: [],
          color: getRandomColor(),
          position,
          rotation: getRandomRotation(),
          status: 'pending',
        })

        try {
          const base64 = await compressImage(file)
          const result = await analyzeContent('image', base64, apiConfig || undefined)

          // 更新便签
          const pendingNote = [...useBoardStore.getState().notes]
            .reverse()
            .find((n) => n.status === 'pending')
          if (pendingNote) {
            updateNote(pendingNote.id, {
              content: base64,
              keywords: result.keywords,
              status: 'ready',
            })
          }
          addToast('便签添加成功', 'success')
        } catch (error) {
          const pendingNote = [...useBoardStore.getState().notes]
            .reverse()
            .find((n) => n.status === 'pending')
          if (pendingNote) {
            updateNote(pendingNote.id, { status: 'failed' })
          }
          addToast(error instanceof Error ? error.message : '分析失败', 'error')
        }
      }
    },
    [addNote, updateNote, apiConfig]
  )

  const { getRootProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
  })

  // 双击创建文字便签
  const handleDoubleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.note-card')) return

    const rect = boardRef.current?.getBoundingClientRect()
    if (rect) {
      setInputPosition({
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      })
    }
    setInputOpen(true)
  }

  // 提交文字便签
  const handleTextSubmit = async (content: string) => {
    const position = {
      x: 0.2 + Math.random() * 0.6,
      y: 0.2 + Math.random() * 0.6,
    }

    addNote({
      type: 'text',
      content,
      keywords: [],
      color: getRandomColor(),
      position,
      rotation: getRandomRotation(),
      status: 'pending',
    })

    try {
      const result = await analyzeContent('text', content, apiConfig || undefined)
      const pendingNote = [...useBoardStore.getState().notes]
        .reverse()
        .find((n) => n.status === 'pending')
      if (pendingNote) {
        updateNote(pendingNote.id, {
          keywords: result.keywords,
          status: 'ready',
        })
      }
      addToast('便签添加成功', 'success')
    } catch (error) {
      const pendingNote = [...useBoardStore.getState().notes]
        .reverse()
        .find((n) => n.status === 'pending')
      if (pendingNote) {
        updateNote(pendingNote.id, { status: 'failed' })
      }
      addToast(error instanceof Error ? error.message : '分析失败', 'error')
    }
  }

  // 重试失败的分析
  const handleRetry = async (noteId: string) => {
    const note = notes.find((n) => n.id === noteId)
    if (!note) return

    updateNote(noteId, { status: 'pending' })

    try {
      const result = await analyzeContent(note.type, note.content, apiConfig || undefined)
      updateNote(noteId, { keywords: result.keywords, status: 'ready' })
      addToast('重新分析成功', 'success')
    } catch (error) {
      updateNote(noteId, { status: 'failed' })
      addToast(error instanceof Error ? error.message : '分析失败', 'error')
    }
  }

  // 滚轮缩放
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      setScale(clamp(scale + delta, 0.5, 2))
    }
  }

  // 点击失败便签重试
  const handleNoteClick = (noteId: string) => {
    const note = notes.find((n) => n.id === noteId)
    if (note?.status === 'failed') {
      handleRetry(noteId)
    }
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-paper-100 relative">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 h-14 bg-paper-50/80 backdrop-blur border-b border-paper-200 flex items-center justify-between px-4 z-10">
        <div className="flex items-center gap-2">
          <button
            onClick={toggleDrawer}
            className="w-10 h-10 rounded-full hover:bg-paper-200 flex items-center justify-center transition-colors"
          >
            📊
          </button>
          <button
            onClick={toggleSettings}
            className="w-10 h-10 rounded-full hover:bg-paper-200 flex items-center justify-center transition-colors"
          >
            ⚙️
          </button>
        </div>
        <h1 className="font-serif text-xl text-paper-700">MoodBoard</h1>
        <div className="text-sm text-paper-500">
          {notes.length} 条便签 · {Math.round(scale * 100)}%
        </div>
      </div>

      {/* Board */}
      <div
        ref={boardRef}
        {...getRootProps()}
        className={`absolute inset-0 top-14 ${isDragActive ? 'bg-note-coral/10' : ''}`}
        onDoubleClick={handleDoubleClick}
        onWheel={handleWheel}
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--paper-grid) 1px, transparent 1px),
            linear-gradient(to bottom, var(--paper-grid) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      >
        {/* Notes */}
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          {notes.map((note) => {
            const isHighlighted =
              selectedKeyword && note.keywords.includes(selectedKeyword)
            const isDimmed =
              selectedKeyword && !note.keywords.includes(selectedKeyword)

            return (
              <div
                key={note.id}
                onClick={() => handleNoteClick(note.id)}
              >
                <NoteCard
                  note={note}
                  isHighlighted={!!isHighlighted}
                  isDimmed={!!isDimmed}
                  onDelete={deleteNote}
                />
              </div>
            )
          })}
        </div>

        {/* Drag hint */}
        {isDragActive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-note-coral/20 border-2 border-dashed border-note-coral rounded-2xl px-8 py-4">
              <span className="font-hand text-xl text-note-coral">拖放图片到这里</span>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <NoteInput
        isOpen={inputOpen}
        position={inputPosition}
        onClose={() => setInputOpen(false)}
        onSubmit={handleTextSubmit}
      />

      <StatsDrawer
        isOpen={isDrawerOpen}
        onClose={toggleDrawer}
        notes={notes}
        selectedKeyword={selectedKeyword}
        onKeywordSelect={setSelectedKeyword}
      />

      <Settings
        isOpen={isSettingsOpen}
        onClose={toggleSettings}
        onSave={(config) => {
          setApiConfig(config)
          saveApiConfigToDB(config)
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
