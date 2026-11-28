// 珠峰主题皮肤 zhufeng-theme
//
// 桌面端 / 手机端：
//   · 双模式配色：日照金山（暖雪纸面 + 深靛墨字）/ 星夜珠峰（深夜蓝 + 月光雪字）
//   · 动态背景：日照金山、旗云、雾带、银河与流星
//   · 对话样式：衬线标题；你的消息是靛墨色气泡配香槟金细边；回复是雪色卡片
//   · 声音（可选，标题栏喇叭开启）：高原的风，发送/完成时一声很轻的铃
// 终端：状态栏把「上下文用量」画成攀登海拔，从大本营到 8848；等待时显示登山用语。
//
// 桌宠：珠小峰（见 pet-hooks.tsx）
//
// 命令：/zhufeng on | off | status · /xiaofeng show | hide

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeMessageRule, ThemeSetArgs, ThemeSound } from 'claude-code'

import type { Climb, Pet } from '../types'
import { makeColors } from './make-colors.js'
import { petMeasure, petStart, petSubmit, registerPet } from './pet-hooks'
import { SCENE_ALT, sceneSvg } from './scene'

const PLUGIN = 'zhufeng-theme'
const SCENE = 'zhufeng-summit'
const SUMMIT = 8848

// ── 色板 ────────────────────────────────────────────────
// 冰川蓝为主色，香槟金为点缀；页面底色与背景最底部的渐隐色一致，画面无缝融进界面。
const { theme, problems } = makeColors({
  label: '珠峰 Zhufeng',
  roles: { accent: '#2f5f9e', danger: '#b83a2e', success: '#3c8459', warning: '#b8862f', pro: '#6550a3' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ece8e1',
        'surface-1': '#f3f0eb',
        'surface-2': '#f9f7f3',
        'text-primary': '#131b2a',
        'text-secondary': '#384255',
        'text-muted': '#566072',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a1120',
        'surface-1': '#0f182a',
        'surface-2': '#141e33',
        'surface-3': '#18233a',
        'text-primary': '#edf0f5',
        'text-secondary': '#c3cad6',
        'text-muted': '#97a1b2',
      },
    },
  },
})

// 消息颜色随模式变化
const light = theme.inputs.light
const dark = theme.inputs.dark
if (light && dark) {
  Object.assign(light, {
    'bg-user-message': '#1b2740',
    'text-user-message': '#f5f1e8',
    'bg-assistant-message': '#f8f6f1',
    'text-assistant-message': '#131b2a',
  })
  Object.assign(dark, {
    'bg-user-message': '#24345a',
    'text-user-message': '#f2efe6',
    'bg-assistant-message': '#0f182a',
    'text-assistant-message': '#edf0f5',
  })
}

// ── 对话样式 ────────────────────────────────────────────
const GOLD_HAIRLINE = '#c9a45c80'
const softShadow = { x: 0, y: 8, blur: 24, color: '#0a11201a' } as const

const user: ThemeMessageRule = {
  backgroundColor: 'bg-user-message',
  color: 'text-user-message',
  borderColor: GOLD_HAIRLINE,
  borderWidth: 1,
  radius: [18, 18, 6, 18],
  paddingX: 16,
  paddingY: 11,
  shadow: softShadow,
}

const assistant: ThemeMessageRule = {
  backgroundColor: 'bg-assistant-message',
  color: 'text-assistant-message',
  borderColor: '#8a96a82e',
  borderWidth: 1,
  radius: 18,
  paddingX: 20,
  paddingY: 16,
  shadow: softShadow,
}

// ── 声音：高原的风 ──────────────────────────────────────
const SOUND: ThemeSound = {
  ambience: {
    layers: [
      // 低处持续的风
      { wave: 'brown', drone: true, gain: 0.22, filter: { type: 'lowpass', hz: 380, to: 620 }, tremolo: { hz: 0.07, depth: 0.5 } },
      // 高处掠过山脊的呼啸
      { wave: 'pink', drone: true, gain: 0.06, filter: { type: 'bandpass', hz: 900, to: 1500 }, tremolo: { hz: 0.11, depth: 0.7 }, pan: 0.3 },
      // 偶尔一声远处的风铃
      { wave: 'bell', notes: ['E6', 'B5', 'G#6'], scatter: 0.04, gain: 0.05, release: 3, pan: -0.4 },
    ],
    reverb: 0.5,
  },
  cues: {
    send: { layers: [{ wave: 'sine', notes: ['E5'], gain: 0.18, attack: 0.005, release: 0.35 }] },
    done: { layers: [{ wave: 'bell', notes: ['B4', 'E5', 'G#5'], step: 0.09, gain: 0.2, release: 1.6 }], reverb: 0.4 },
    compact: { layers: [{ wave: 'pink', filter: { type: 'lowpass', hz: 1400, to: 300 }, gain: 0.18, attack: 0.08, release: 1.2 }] },
  },
}

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE, glass: { blur: 4, opacity: 0.3 } },
  sound: SOUND,
  style: {
    Heading: { fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 0.6 },
    UserMessage: user,
    AssistantMessage: assistant,
    ToolUse: { fontFamily: ['mono'], backgroundColor: 'surface-1', radius: 10, paddingX: 10, paddingY: 4 },
  },
}

const climb = atom({ plugin: 'zhufeng-theme', key: 'climb' } as const, null)
const PET_START: Pet = { mood: 'idle', line: '一起向上！' }
const pet = atom({ plugin: 'zhufeng-theme', key: 'pet' } as const, PET_START)

// 海拔分段：把上下文用量映射成攀登路线上的营地。
function camp(m: number): string {
  if (m >= 8600) return '冲顶 · 建议 /compact 下撤休整'
  if (m >= 7900) return '突击营地 C4'
  if (m >= 7100) return '三号营地 C3'
  if (m >= 6400) return '二号营地 C2'
  if (m >= 6000) return '一号营地 C1'
  return '大本营 EBC'
}

const CLIMB_WORDS = ['攀登中', '破冰前行', '架设路绳', '向上突击', '冲顶中', '扎营整备', '穿越冰川', '登顶在望']

async function setLook($: EngineInterface) {
  // 新版本全量生效；旧版本不认识 sound / style 时逐级退回
  const attempts: ThemeSetArgs[] = [LOOK, { ...LOOK, sound: undefined }, { colors: LOOK.colors, backdrop: LOOK.backdrop }]
  let lastError: unknown
  for (const args of attempts) {
    try {
      const clean = Object.fromEntries(Object.entries(args).filter(([, v]) => v !== undefined)) as ThemeSetArgs
      const set = await $.theme.set(clean)
      if (!set.isDrawn) $.ui.log(`${PLUGIN}: 主题已设置，此处不绘制：${set.reason}`, { to: 'debug' })
      return set
    } catch (error) {
      lastError = error
      $.ui.log(`${PLUGIN}: ${String(error)}`, { to: 'debug' })
    }
  }
  throw lastError
}

export const register: Register = on => {
  registerPet(on)
  let word: string = '攀登中'

  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'zhufeng', description: '珠峰主题：/zhufeng on | off | status' })
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(`${PLUGIN}: ${unpainted}`)
    if ((await $.store.get('off')) !== true) await setLook($).catch(() => undefined)
    const result = await next(e)
    await petStart($).catch(() => undefined)
    return result
  })

  on('command.run', { command: 'zhufeng' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === 'off') {
      await $.store.set('off', true)
      await $.theme.clear()
      return { text: '已下山。珠峰主题已关闭，之后的会话也保持关闭。/zhufeng on 重新登山。' }
    }
    if (arg === 'status') {
      const c = await read($, climb)
      const m = Math.round(((c?.percent ?? 0) / 100) * SUMMIT)
      return { text: `▲ 当前海拔 ${m.toLocaleString()} m / ${SUMMIT} m · ${camp(m)}` }
    }
    if (arg === 'on' || arg === '') {
      await $.store.delete('off')
      const set = await setLook($)
      return { text: set.isDrawn ? '▲ 珠峰主题已开启。点标题栏的喇叭，可以听见高原的风。' : `▲ 珠峰主题已开启，但当前界面不绘制主题（${set.reason}）。终端里看底部的海拔状态栏。` }
    }
    return { text: '用法：/zhufeng on | off | status' }
  })

  // 记下上下文用量，状态栏据此画海拔
  on('session.measure', async ($, e, next) => {
    const percent = e.context.percent
    petMeasure(percent)
    if (percent !== undefined) await update($, climb, (): Climb => ({ percent }))
    return next(e)
  })

  // 每轮换一个登山用语
  on('prompt.submit', async ($, e, next) => {
    word = CLIMB_WORDS[Math.floor(Math.random() * CLIMB_WORDS.length)] ?? '攀登中'
    await petSubmit($).catch(() => undefined)
    return next(e)
  })

  on('ui.render', { component: 'Spinner' }, ($, e, next) => next({ ...e, props: { ...e.props, word } }))

  // 背景只画自己的场景
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE) return next(e)
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={sceneSvg()} alt={SCENE_ALT} />
  })

  // 终端状态栏：海拔条
  //   ▲ 珠峰  ━━━━━━━━╸──────────  5,309 m  一号营地 C1
  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    if ((await $.store.get('off')) === true || e.props.maxRows < 1) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const c = await read($, climb)
    const buddy = await read($, pet)
    const pct = Math.max(0, Math.min(100, c?.percent ?? 0))
    const m = Math.round((pct / 100) * SUMMIT)
    const width = 18
    const filled = Math.min(width - 1, Math.floor((pct / 100) * width))
    const tone = m >= 8600 ? '#e0614f' : m >= 7100 ? '#e3b25e' : '#7fb0e6'
    const mine = (
      <Box>
        <Text color="#e3b25e" weight="bold">▲ 珠峰  </Text>
        <Text color={tone}>{'━'.repeat(filled)}╸</Text>
        <Text dimColor>{'─'.repeat(width - filled - 1)}</Text>
        <Text color={tone} weight="bold">  {m.toLocaleString()} m</Text>
        <Text dimColor>  {camp(m)}</Text>
        <Text color="#7fb0e6">   ฅ 珠小峰：</Text>
        <Text>{buddy.line}</Text>
      </Box>
    )
    if (e.props.text === null || e.props.maxRows < 2) return mine
    return (
      <Box flexDirection="column">
        {await next(e)}
        {mine}
      </Box>
    )
  })
}
