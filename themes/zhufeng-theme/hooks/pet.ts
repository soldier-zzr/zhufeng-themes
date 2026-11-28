// 珠小峰：珠峰学苑的雪豹伙伴。
// 形象来自官方八款表情（扁平插画版，逐张矢量化在 pet-art.ts），
// 这里只负责按心情挑图，并加一点慢慢的呼吸起伏。

import { ART } from './pet-art'

export type Mood = 'idle' | 'received' | 'thinking' | 'reading' | 'cheer' | 'done' | 'confused' | 'summit'

export const MOOD_ALT: Record<Mood, string> = {
  idle: '珠小峰站着微笑',
  received: '珠小峰举起双手开心大笑',
  thinking: '珠小峰托着下巴抬头思考',
  reading: '珠小峰捧着一本书认真看资料',
  cheer: '珠小峰举起拳头加油打气',
  done: '珠小峰眨眼比耶，事情搞定了',
  confused: '珠小峰歪着头，头顶冒出一个问号',
  summit: '珠小峰站在山石上举着橙色小旗',
}

// 站在山石上的登顶图不起伏，其余轻轻上下浮动
const STYLE = `<style>
.bob{animation:bob 3.4s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
</style>`

export function petSvg(mood: Mood): string {
  const art: string = ART[mood]
  const open = art.indexOf('>') + 1
  const close = art.lastIndexOf('</svg>')
  const head = art.slice(0, open)
  const body = art.slice(open, close)
  const group = mood === 'summit' ? `<g>${body}</g>` : `<g class="bob">${body}</g>`
  return `${head}${STYLE}${group}</svg>`
}
