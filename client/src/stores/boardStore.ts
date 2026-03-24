import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { NoteColor } from '@/lib/utils'

export interface Note {
  id: string
  type: 'image' | 'text'
  content: string
  keywords: string[]
  color: NoteColor
  createdAt: string
  updatedAt: string
  position: { x: number; y: number }
  rotation: number
  status: 'ready' | 'pending' | 'failed'
}

export interface ApiConfig {
  apiKey: string
  baseUrl: string
  model: string
}

interface BoardState {
  notes: Note[]
  selectedKeyword: string | null
  isDrawerOpen: boolean
  isSettingsOpen: boolean
  scale: number
  offset: { x: number; y: number }

  // Actions
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateNote: (id: string, updates: Partial<Note>) => void
  deleteNote: (id: string) => void
  setSelectedKeyword: (keyword: string | null) => void
  toggleDrawer: () => void
  toggleSettings: () => void
  setScale: (scale: number) => void
  setOffset: (offset: { x: number; y: number }) => void
  loadNotes: () => Promise<void>
}

export const useBoardStore = create<BoardState>((set, get) => ({
  notes: [],
  selectedKeyword: null,
  isDrawerOpen: false,
  isSettingsOpen: false,
  scale: 1,
  offset: { x: 0, y: 0 },

  addNote: (noteData) => {
    const note: Note = {
      ...noteData,
      id: nanoid(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    set((state) => ({ notes: [...state.notes, note] }))
    // 保存到 IndexedDB
    saveNoteToDB(note)
  },

  updateNote: (id, updates) => {
    set((state) => ({
      notes: state.notes.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      ),
    }))
    const note = get().notes.find((n) => n.id === id)
    if (note) updateNoteInDB(note)
  },

  deleteNote: (id) => {
    set((state) => ({ notes: state.notes.filter((n) => n.id !== id) }))
    deleteNoteFromDB(id)
  },

  setSelectedKeyword: (keyword) => set({ selectedKeyword: keyword }),
  toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
  toggleSettings: () => set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
  setScale: (scale) => set({ scale: Math.min(Math.max(scale, 0.5), 2) }),
  setOffset: (offset) => set({ offset }),

  loadNotes: async () => {
    const notes = await getAllNotesFromDB()
    set({ notes })
  },
}))

// IndexedDB helpers
const DB_NAME = 'moodboard-db'
const STORE_NAME = 'notes'
const CONFIG_STORE_NAME = 'config'

async function openDB() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('createdAt', 'createdAt')
        store.createIndex('keywords', 'keywords', { multiEntry: true })
      }
      if (!db.objectStoreNames.contains(CONFIG_STORE_NAME)) {
        db.createObjectStore(CONFIG_STORE_NAME)
      }
    }
  })
}

export async function saveNoteToDB(note: Note) {
  const db = await openDB()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(note)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getAllNotesFromDB(): Promise<Note[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const request = tx.objectStore(STORE_NAME).getAll()
    request.onsuccess = () => resolve(request.result || [])
    request.onerror = () => reject(request.error)
  })
}

export async function updateNoteInDB(note: Note) {
  const db = await openDB()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(note)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function deleteNoteFromDB(id: string) {
  const db = await openDB()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

// API 配置存储
export async function saveApiConfigToDB(config: ApiConfig) {
  const db = await openDB()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(CONFIG_STORE_NAME, 'readwrite')
    tx.objectStore(CONFIG_STORE_NAME).put(config, 'api')
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function loadApiConfig(): Promise<ApiConfig | null> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CONFIG_STORE_NAME, 'readonly')
    const request = tx.objectStore(CONFIG_STORE_NAME).get('api')
    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () => reject(request.error)
  })
}
