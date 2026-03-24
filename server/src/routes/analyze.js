import express from 'express'
import OpenAI from 'openai'
import dotenv from 'dotenv'

dotenv.config()

const router = express.Router()

const SYSTEM_PROMPT = `你是一个善于提炼意象的诗人。用户给出一段文字或描述了一张图片，
请生成5个精准且富有美感的关键词，这些关键词能够概括内容的核心情绪和主题。

返回格式要求（严格遵守）：
- 直接返回 JSON 格式，不要任何其他解释文字
- 键名为 "keywords"，值为包含5个关键词的数组
- 每个关键词 2-4 个字，简洁有力
- 示例：{"keywords": ["宁静", "咖啡", "晨光", "阅读", "慵懒"]}`

router.post('/', async (req, res) => {
  try {
    const { type, content, model, apiKey, baseUrl } = req.body

    if (!type || !content) {
      return res.status(400).json({
        error: 'INVALID_REQUEST',
        message: '缺少 type 或 content 字段'
      })
    }

    if (type !== 'image' && type !== 'text') {
      return res.status(400).json({
        error: 'INVALID_REQUEST',
        message: 'type 必须是 "image" 或 "text"'
      })
    }

    // 使用请求中的配置或默认配置
    const modelName = model || process.env.DEFAULT_MODEL_NAME || 'gpt-4o'
    const key = apiKey || process.env.DEFAULT_API_KEY
    const base = baseUrl || process.env.DEFAULT_API_BASE_URL || 'https://api.openai.com/v1'

    if (!key) {
      return res.status(400).json({
        error: 'INVALID_REQUEST',
        message: '未配置 API Key，请在设置中配置或设置 DEFAULT_API_KEY 环境变量'
      })
    }

    const client = new OpenAI({ apiKey: key, baseURL: base })

    let userContent
    if (type === 'text') {
      userContent = content
    } else {
      // 图片：使用 base64
      userContent = `请分析这张图片，生成5个关键词：\ndata:image/jpeg;base64,${content}`
    }

    const completion = await client.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userContent }
      ],
      temperature: 0.8,
    })

    const responseText = completion.choices[0]?.message?.content?.trim()

    if (!responseText) {
      return res.status(502).json({
        error: 'AI_SERVICE_ERROR',
        message: 'AI 返回内容为空'
      })
    }

    // 尝试解析 JSON
    let keywords
    try {
      // 提取 JSON（可能有 markdown 代码块）
      const jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/) || responseText.match(/(\{[\s\S]*\})/)
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : responseText
      const parsed = JSON.parse(jsonStr)
      keywords = parsed.keywords
    } catch {
      // 尝试直接解析
      try {
        const parsed = JSON.parse(responseText)
        keywords = parsed.keywords
      } catch {
        return res.status(502).json({
          error: 'AI_SERVICE_ERROR',
          message: 'AI 返回格式错误，无法解析'
        })
      }
    }

    if (!Array.isArray(keywords) || keywords.length !== 5) {
      return res.status(502).json({
        error: 'AI_SERVICE_ERROR',
        message: `AI 应返回5个关键词，实际返回了 ${Array.isArray(keywords) ? keywords.length : '非数组'}`
      })
    }

    res.json({ keywords })
  } catch (error) {
    console.error('Analyze error:', error)
    if (error.status === 429) {
      return res.status(429).json({
        error: 'RATE_LIMIT',
        message: '请求过于频繁，请稍后再试'
      })
    }
    res.status(502).json({
      error: 'AI_SERVICE_ERROR',
      message: error.message || 'AI 服务调用失败'
    })
  }
})

export default router
