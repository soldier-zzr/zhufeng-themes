// 珠小峰桌宠：住在桌面端对话区右下角的小窗里，跟着你和 Claude 的节奏换表情。
//
//   你发消息      → 收到！（开心）→ 让我想想…（托腮）
//   查资料类工具  → 翻资料中（捧书）
//   动手类工具    → 加油干！（举拳）
//   工具出错/被拒 → 咦？（歪头问号）
//   回答完成      → 搞定！（眨眼比耶），一会儿后回到待机
//   上下文快满    → 快登顶啦！（插旗），提醒 /compact
//
// 命令：/xiaofeng show | hide

import { atom, read, update } from 'claude-code'
import type { EngineInterface, On, Timer } from 'claude-code'

import type { Pet, PetMood } from '../types'
import { MOOD_ALT, petSvg } from './pet'

const PANE = 'xiaofeng'
const READ_TOOLS = new Set(['Read', 'Grep', 'Glob', 'WebFetch', 'WebSearch', 'NotebookRead', 'LS'])
const IDLE_LINES = ['一起向上！', '我在这儿陪你～', '今天也向上一点点', '有事随时叫我', '看见更大的世界']

const START: Pet = { mood: 'idle', line: '一起向上！' }
const pet = atom({ plugin: 'zhufeng-theme', key: 'pet' } as const, START)
const petOff = atom({ plugin: 'zhufeng-theme', key: 'petOff' } as const, false)

function idleLine(): string {
  return IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)] ?? '一起向上！'
}

let timer: Timer | undefined
let nearSummit = false

async function setMood($: EngineInterface, mood: PetMood, line: string, then?: { after: number; mood: PetMood; line: string }) {
  timer?.cancel()
  timer = undefined
  await update($, pet, (): Pet => ({ mood, line }))
  if (then) {
    timer = $.clock.after(then.after, () => {
      void update($, pet, (now: Pet): Pet => (now.mood === mood ? { mood: then.mood, line: then.line } : now))
    })
  }
}

async function show($: EngineInterface) {
  if (await read($, petOff)) return
  const surfaces = await $.session.surfaces()
  if (!surfaces.some(s => s === 'desktop' || s === 'mobile')) return
  await $.ui.open({ id: PANE, title: '珠小峰', placement: 'widget', backgroundColor: 'transparent' })
}

// 由主模块的同名钩子调用
export async function petStart($: EngineInterface) {
  await $.command.register({ name: 'xiaofeng', description: '珠小峰桌宠：/xiaofeng show | hide' })
  await setMood($, 'idle', idleLine())
  await show($).catch(() => undefined)
}

export function petMeasure(percent: number | undefined) {
  if (percent !== undefined) nearSummit = percent >= 90
}

export async function petSubmit($: EngineInterface) {
  await setMood($, 'received', '收到！', { after: 1600, mood: 'thinking', line: '让我想想…' })
}

export function registerPet(on: On) {
  on('session.attach', async ($, e, next) => {
    const result = await next(e)
    await show($).catch(() => undefined)
    return result
  })

  on('command.run', { command: 'xiaofeng' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === 'hide') {
      await update($, petOff, () => true)
      await $.ui.close({ id: PANE }).catch(() => undefined)
      return { text: '珠小峰去休息啦。/xiaofeng show 叫它回来。' }
    }
    await update($, petOff, () => false)
    await $.ui.open({ id: PANE, title: '珠小峰', placement: 'widget', backgroundColor: 'transparent' })
    await setMood($, 'received', '我来啦！', { after: 3000, mood: 'idle', line: '一起向上！' })
    return { text: '珠小峰来陪你了。' }
  })

  on('tool.call', async ($, e, next) => {
    if (READ_TOOLS.has(e.tool)) await setMood($, 'reading', '翻资料中…')
    else await setMood($, 'cheer', '加油干！')
    const result = await next(e)
    if (result.deny !== undefined || result.isError === true) {
      await setMood($, 'confused', '咦？这步没成，换个办法', { after: 2500, mood: 'thinking', line: '让我想想…' })
    } else {
      await setMood($, 'thinking', '让我想想…')
    }
    return result
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    const rest = { after: 12000, mood: 'idle' as const, line: idleLine() }
    if (e.reason === 'answer') {
      if (nearSummit) await setMood($, 'summit', '快登顶啦！/compact 休整一下')
      else await setMood($, 'done', '搞定！一起向上～', rest)
    } else if (e.reason === 'aborted') {
      await setMood($, 'idle', '好，先停下')
    } else {
      await setMood($, 'confused', '出了点状况，再试一次？', rest)
    }
    return result
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      const { Text } = $.ui.resolve(e)
      const now = await read($, pet)
      return <Text>ฅ 珠小峰：{now.line}</Text>
    }
    const { Box, Svg, Text } = $.ui.resolve(e)
    const now = await read($, pet)
    const small = e.props.placement === 'widget'
    const size = small ? 104 : 150
    return (
      <Box flexDirection="column" alignItems="center">
        <Svg source={petSvg(now.mood)} alt={`${MOOD_ALT[now.mood]}：${now.line}`} width={size} height={Math.round(size * 473 / 330)} />
        <Text size={small ? 'footnote' : 'body'} weight="medium">{now.line}</Text>
      </Box>
    )
  })
}
