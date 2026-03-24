import { useEffect, useRef } from 'react'
import { COLOR_MAP, type NoteColor } from '@/lib/utils'

interface WordCloudProps {
  words: Array<{ text: string; value: number; color?: NoteColor }>
  onWordClick: (word: string) => void
  selectedWord: string | null
}

export function WordCloud({ words, onWordClick, selectedWord }: WordCloudProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    ctx.clearRect(0, 0, rect.width, rect.height)

    if (words.length === 0) {
      ctx.fillStyle = '#9CA3AF'
      ctx.font = '16px Caveat'
      ctx.textAlign = 'center'
      ctx.fillText('暂无关键词数据', rect.width / 2, rect.height / 2)
      return
    }

    // 计算字体大小范围
    const maxValue = Math.max(...words.map((w) => w.value))
    const minValue = Math.min(...words.map((w) => w.value))
    const fontSizeRange = [14, 32]

    // 布局参数
    const padding = 10
    const maxAttempts = 100

    type PlacedWord = {
      text: string
      x: number
      y: number
      size: number
      color: string
    }

    const placedWords: PlacedWord[] = []

    // 按 value 排序（大词优先放置）
    const sortedWords = [...words].sort((a, b) => b.value - a.value)

    for (const word of sortedWords) {
      const normalized = maxValue > minValue
        ? (word.value - minValue) / (maxValue - minValue)
        : 0.5
      const fontSize = fontSizeRange[0] + normalized * (fontSizeRange[1] - fontSizeRange[0])

      ctx.font = `${fontSize}px Caveat`
      const metrics = ctx.measureText(word.text)
      const wordWidth = metrics.width
      const wordHeight = fontSize

      let placed = false
      for (let attempt = 0; attempt < maxAttempts && !placed; attempt++) {
        const x = padding + Math.random() * (rect.width - wordWidth - padding * 2)
        const y = padding + fontSize + Math.random() * (rect.height - wordHeight - padding * 2)

        // 检查碰撞
        const overlaps = placedWords.some((pw) => {
          return (
            x < pw.x + pw.size * pw.text.length + 10 &&
            x + wordWidth + 10 > pw.x &&
            y - fontSize < pw.y + 5 &&
            y + 5 > pw.y - pw.size
          )
        })

        if (!overlaps) {
          placedWords.push({
            text: word.text,
            x,
            y,
            size: fontSize,
            color: word.color ? COLOR_MAP[word.color] : '#6B7280',
          })
          placed = true
        }
      }

      // 如果放置失败，仍然强制放置
      if (!placed) {
        const x = padding + Math.random() * (rect.width - wordWidth - padding * 2)
        const y = padding + fontSize + Math.random() * (rect.height - wordHeight - padding * 2)
        placedWords.push({
          text: word.text,
          x,
          y,
          size: fontSize,
          color: word.color ? COLOR_MAP[word.color] : '#6B7280',
        })
      }
    }

    // 绘制
    for (const pw of placedWords) {
      const isSelected = selectedWord === pw.text
      ctx.font = `${pw.size}px Caveat`
      ctx.textAlign = 'left'

      if (isSelected) {
        ctx.fillStyle = '#FF8A80'
        ctx.fillText(pw.text, pw.x - 2, pw.y - 2)
      }

      ctx.fillStyle = pw.color
      ctx.fillText(pw.text, pw.x, pw.y)
    }

    // 点击处理
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      for (const pw of placedWords) {
        ctx.font = `${pw.size}px Caveat`
        const width = ctx.measureText(pw.text).width

        if (
          x >= pw.x - 4 &&
          x <= pw.x + width + 4 &&
          y >= pw.y - pw.size &&
          y <= pw.y + 4
        ) {
          onWordClick(pw.text)
          break
        }
      }
    }

    canvas.addEventListener('click', handleClick)
    return () => canvas.removeEventListener('click', handleClick)
  }, [words, selectedWord, onWordClick])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ minHeight: '200px' }}
    />
  )
}
