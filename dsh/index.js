/**
 * dsh-zhufeng-theme — host half.
 *
 * 1. 静态素材：雪山背景（浅色/深色）与珠小峰八款表情，/zhufeng/art/<name>.svg。
 * 2. 珠小峰的状态：监听所有会话事件，/zhufeng/state 返回
 *      { mood, line, at, now,            此刻的心情和台词
 *        running: { since } | null,     正在运行的回合从何时开始
 *        pendingAsk,                    是否有等你确认的操作
 *        seq: { done, ask, error },     每类事件的计数，浏览器据此弹提醒、响提示音
 *        today, streak }                今日战报与连续使用天数
 * 3. 今日战报存在 ~/.dsh/zhufeng/stats.json（只记数字：轮数、工具次数、时长），保留 90 天。
 *
 * 只读路由；唯一写入的文件是上面的统计文件。不读任何凭据，不记录对话内容。
 */

import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'zhufeng-theme'
export const inject = ['webServer']

const ART = ['scene-light', 'scene-dark', 'idle', 'received', 'thinking', 'reading', 'cheer', 'done', 'confused', 'summit']
const READ_TOOL = /read|grep|glob|search|fetch|list|view|find|ls|cat|open/i
const STATS_DIR = join(homedir(), '.dsh', 'zhufeng')
const STATS_FILE = join(STATS_DIR, 'stats.json')
const KEEP_DAYS = 90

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

function dayKey(time = Date.now()) {
  const d = new Date(time)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function emptyDay() {
  return { turns: 0, tools: 0, errors: 0, runMs: 0, longestMs: 0 }
}

function loadStats() {
  try {
    const data = JSON.parse(readFileSync(STATS_FILE, 'utf8'))
    if (data && typeof data.days === 'object') return data
  } catch (err) {}
  return { version: 1, days: {} }
}

function streakOf(days) {
  let count = 0
  const cursor = new Date()
  // 今天还没用也不算断：从今天或昨天往回数
  if (!(days[dayKey(cursor)]?.turns > 0)) cursor.setDate(cursor.getDate() - 1)
  while (days[dayKey(cursor)]?.turns > 0) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}

function moodFor(type, data) {
  if (type === 'turn/start') return { mood: 'received', line: '收到！' }
  if (type === 'approval/asked') return { mood: 'confused', line: '这步需要你点个头～' }
  if (type === 'tool/call') {
    const tool = String(data.name || data.toolName || '')
    return READ_TOOL.test(tool) ? { mood: 'reading', line: '翻资料中…' } : { mood: 'cheer', line: '加油干！' }
  }
  if (type === 'tool/result') {
    return isFailure(data) ? { mood: 'confused', line: '咦？这步没成，换个办法' } : { mood: 'thinking', line: '让我想想…' }
  }
  if (type === 'turn/end') {
    const reason = endReason(data)
    if (/abort|cancel|interrupt/i.test(reason)) return { mood: 'idle', line: '好，先停下' }
    if (/error|fail/i.test(reason)) return { mood: 'confused', line: '出了点状况，再试一次？' }
    return { mood: 'done', line: '搞定！一起向上～' }
  }
  return null
}

function isFailure(data) {
  return data.isError === true || data.is_error === true || data.error != null
}

function endReason(data) {
  const reason = data.reason
  return String((reason && typeof reason === 'object' ? reason.kind : reason) || data.stopReason || '')
}

export function apply(ctx) {
  const art = loadArt()
  const stats = loadStats()
  let state = { mood: 'idle', line: '一起向上！', at: Date.now() }
  const seq = { done: 0, ask: 0, error: 0 }
  const running = new Map() // sessionId -> turn start time
  let pendingAsk = false
  let saveTimer = null

  function today() {
    const key = dayKey()
    if (!stats.days[key]) {
      stats.days[key] = emptyDay()
      const keys = Object.keys(stats.days).sort()
      for (const old of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete stats.days[old]
    }
    return stats.days[key]
  }

  function save() {
    if (saveTimer) return
    saveTimer = setTimeout(() => {
      saveTimer = null
      try {
        mkdirSync(STATS_DIR, { recursive: true })
        const tmp = `${STATS_FILE}.tmp`
        writeFileSync(tmp, JSON.stringify(stats))
        renameSync(tmp, STATS_FILE)
      } catch (err) {
        console.warn('[zhufeng-theme] stats not saved:', err && err.message)
      }
    }, 2000)
  }
  ctx.effect(() => () => { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null } }, 'zhufeng-theme: stats timer')

  ctx.on('session/event', (session, event) => {
    try {
      const sid = (session && session.id) || 'default'
      const type = String((event && event.type) || '')
      const data = (event && event.data) || {}
      const now = Date.now()

      if (type === 'turn/start') running.set(sid, now)
      if (type === 'tool/call') { today().tools += 1; save() }
      if (type === 'approval/asked') { pendingAsk = true; seq.ask += 1 }
      else if (type.startsWith('approval/') || type === 'tool/result' || type === 'turn/end') pendingAsk = false
      if (type === 'tool/result' && isFailure(data)) seq.error += 1
      if (type === 'turn/end') {
        const started = running.get(sid)
        running.delete(sid)
        const day = today()
        const reason = endReason(data)
        if (/error|fail/i.test(reason)) { day.errors += 1; seq.error += 1 }
        else if (!/abort|cancel|interrupt/i.test(reason)) { day.turns += 1; seq.done += 1 }
        if (started) {
          const ms = Math.max(0, now - started)
          day.runMs += ms
          day.longestMs = Math.max(day.longestMs, ms)
        }
        save()
      }

      const next = moodFor(type, data)
      if (next) state = { ...next, at: now }
    } catch (err) {}
  })

  ctx.on('session/disposed', (session) => {
    if (session && session.id) running.delete(session.id)
  })

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/zhufeng/state',
    handler: (req, res) => {
      const since = running.size > 0 ? Math.min(...running.values()) : null
      const body = JSON.stringify({
        ...state,
        now: Date.now(),
        running: since === null ? null : { since },
        pendingAsk,
        seq,
        today: today(),
        streak: streakOf(stats.days),
      })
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
