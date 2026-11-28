/**
 * dsh-zhufeng-theme — host half.
 *
 * 1. 提供静态素材：雪山背景（浅色/深色）与珠小峰八款表情，路径 /zhufeng/art/<name>.svg。
 * 2. 监听所有会话事件，算出珠小峰此刻的心情，路径 /zhufeng/state 返回 { mood, line, at }。
 *    浏览器端每秒读一次，并按时间把「收到」过渡到「思考」、把「搞定」过渡回「待机」。
 *
 * 只读路由，不写任何文件，不读任何凭据。
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const name = 'zhufeng-theme'
export const inject = ['webServer']

const ART = ['scene-light', 'scene-dark', 'idle', 'received', 'thinking', 'reading', 'cheer', 'done', 'confused', 'summit']
const READ_TOOL = /read|grep|glob|search|fetch|list|view|find|ls|cat|open/i

function loadArt() {
  const files = new Map()
  for (const id of ART) {
    try {
      files.set(id, readFileSync(fileURLToPath(new URL(`./art/${id}.svg`, import.meta.url))))
    } catch (err) {
      console.warn(`[zhufeng-theme] missing art ${id}:`, err && err.message)
    }
  }
  return files
}

function moodFor(event, state) {
  const type = String((event && event.type) || '')
  const data = (event && event.data) || {}
  if (type === 'turn/start') return { mood: 'received', line: '收到！' }
  if (type === 'approval/asked') return { mood: 'confused', line: '这步需要你点个头～' }
  if (type === 'tool/call') {
    const tool = String(data.name || data.toolName || '')
    return READ_TOOL.test(tool) ? { mood: 'reading', line: '翻资料中…' } : { mood: 'cheer', line: '加油干！' }
  }
  if (type === 'tool/result') {
    const failed = data.isError === true || data.is_error === true || data.error != null
    return failed ? { mood: 'confused', line: '咦？这步没成，换个办法' } : { mood: 'thinking', line: '让我想想…' }
  }
  if (type === 'turn/end') {
    const reason = String(data.reason || data.stopReason || '')
    if (/abort|cancel|interrupt/i.test(reason)) return { mood: 'idle', line: '好，先停下' }
    if (/error|fail/i.test(reason)) return { mood: 'confused', line: '出了点状况，再试一次？' }
    return { mood: 'done', line: '搞定！一起向上～' }
  }
  return null
}

export function apply(ctx) {
  const art = loadArt()
  let state = { mood: 'idle', line: '一起向上！', at: Date.now() }

  ctx.on('session/event', (session, event) => {
    try {
      const next = moodFor(event, state)
      if (next) state = { ...next, at: Date.now() }
    } catch (err) {}
  })

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/zhufeng/state',
    handler: (req, res) => {
      const body = JSON.stringify({ ...state, now: Date.now() })
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(body)
    },
  }), 'zhufeng-theme: state route')

  for (const id of ART) {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact',
      path: `/zhufeng/art/${id}.svg`,
      handler: (req, res) => {
        const bytes = art.get(id)
        if (!bytes) { res.writeHead(404); res.end(); return }
        res.writeHead(200, {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'Content-Length': String(bytes.length),
          'X-Content-Type-Options': 'nosniff',
        })
        res.end(bytes)
      },
    }), `zhufeng-theme: art ${id}`)
  }
}
