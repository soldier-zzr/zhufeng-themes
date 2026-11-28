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
 * 4. DeepSeek 余额，/zhufeng/state 里的 balance，供余额提醒用。两条路，都按可选服务读取：
 *      ① DSH 凭据库里的 DEEPSEEK_API_KEY → 只发给 api.deepseek.com/user/balance；
 *      ② 没有密钥时用 DSH 自带的 deepseekAccount 服务（左下角余额也是它查的）。
 *    每 10 分钟查一次，每轮对话结束后最多每分钟补查一次。密钥不落盘、不出现在任何响应里。
 *
 * 只读路由；唯一写入的文件是上面的统计文件。不记录对话内容。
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
const BALANCE_URL = 'https://api.deepseek.com/user/balance'
const BALANCE_EVERY_MS = 10 * 60 * 1000
const BALANCE_AFTER_TURN_MS = 60 * 1000

function optional(ctx, name) {
  try { return typeof ctx.get === 'function' ? ctx.get(name) : null } catch (err) { return null }
}

async function balanceFromKey(ctx) {
  const credentials = optional(ctx, 'credentials')
  if (!credentials || typeof credentials.resolve !== 'function') return null
  let cred = null
  try { cred = await credentials.resolve('DEEPSEEK_API_KEY') } catch (err) { return null }
  const key = cred && (cred.value || cred)
  if (typeof key !== 'string' || key.length === 0) return null
  const res = await fetch(BALANCE_URL, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`余额接口 HTTP ${res.status}`)
  const data = await res.json()
  const infos = Array.isArray(data && data.balance_infos) ? data.balance_infos : []
  const info = infos.find((x) => x && x.currency === 'CNY') || infos[0]
  const amount = Number(info && info.total_balance)
  if (!Number.isFinite(amount)) throw new Error('余额接口返回结构异常')
  return { amount, currency: String(info.currency || 'CNY'), source: 'apikey' }
}

async function balanceFromAccount(ctx) {
  const account = optional(ctx, 'deepseekAccount')
  if (!account || typeof account.getBalance !== 'function') return null
  const result = await account.getBalance({
    version: String(process.env.DSH_CLIENT_VERSION || process.env.DSH_VERSION || 'unknown'),
    locale: String(process.env.DSH_LOCALE || 'zh_CN'),
    timezoneOffsetSeconds: -new Date().getTimezoneOffset() * 60,
  })
  if (!result || result.status !== 'ready') return null
  const wallets = [...(Array.isArray(result.value) ? result.value : []), ...(Array.isArray(result.bonusWallets) ? result.bonusWallets : [])]
    .filter((w) => w && Number.isFinite(Number(w.balance)))
  if (wallets.length === 0) return null
  const cny = wallets.filter((w) => String(w.currency || 'CNY').toUpperCase() === 'CNY')
  const use = cny.length > 0 ? cny : wallets
  const amount = use.reduce((sum, w) => sum + Number(w.balance), 0)
  return { amount: Math.round(amount * 100) / 100, currency: String(use[0].currency || 'CNY').toUpperCase(), source: 'account' }
}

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
  let balance = null          // { amount, currency, source, at }
  let balanceError = null
  let balanceBusy = false
  let balanceAt = 0

  async function refreshBalance() {
    if (balanceBusy) return
    balanceBusy = true
    balanceAt = Date.now()
    try {
      let found = null
      try { found = await balanceFromKey(ctx) } catch (err) { balanceError = String((err && err.message) || err) }
      if (!found) found = await balanceFromAccount(ctx)
      if (found) { balance = { ...found, at: Date.now() }; balanceError = null }
      else if (!balance) balanceError = balanceError || '没有找到 DeepSeek 密钥或账号登录'
    } catch (err) {
      balanceError = String((err && err.message) || err)
    } finally {
      balanceBusy = false
    }
  }
  ctx.effect(() => {
    const first = setTimeout(refreshBalance, 3000)
    const timer = setInterval(refreshBalance, BALANCE_EVERY_MS)
    return () => { clearTimeout(first); clearInterval(timer) }
  }, 'zhufeng-theme: balance poll')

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
        if (now - balanceAt > BALANCE_AFTER_TURN_MS) void refreshBalance()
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
        balance,
        balanceError: balance ? null : balanceError,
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
