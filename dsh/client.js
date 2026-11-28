/**
 * dsh-zhufeng-theme — client half.
 *
 *  · 配色：把珠峰色板写进 DSH 的 --dsw-* 浅色/深色令牌（日照金山 / 星夜珠峰）。
 *  · 背景：雪山场景铺在整个界面后面（z-index -1），壳层底色改成半透明，让山透出来。
 *          DSH 深色模式由 body[data-ds-dark-theme] 决定，背景跟着换成星夜版。
 *  · 桌宠：珠小峰住在右下角，每秒读一次 /zhufeng/state 换表情；点它会说一句话；可拖动，位置会记住。
 */

window.__ModuleLoader__.load({
  id: 'dsh-zhufeng-theme',
  factory() {
    const PACKAGE = 'dsh-zhufeng-theme'
    const ART = '/zhufeng/art'
    const LAYER_ID = 'zhufeng-scene'
    const STYLE_ID = 'zhufeng-style'
    const PET_ID = 'zhufeng-pet'
    const FLAG = 'data-zhufeng'
    const POS_KEY = 'zhufeng-pet-pos'
    const HIDE_KEY = 'zhufeng-pet-hidden'

    // ---- 珠峰色板 -------------------------------------------------------------
    const L = {
      page: '#ECE8E1', side: '#F3F0EB', card: '#F9F7F3', input: '#FFFFFF',
      text: '#131B2A', sub: '#384255', muted: '#566072', border: '#DDD6CA',
      accent: '#2F5F9E', accentHover: '#264E83', onAccent: '#FFFFFF',
      gold: '#B8862F', selected: '#E2E8F1', hover: '#E8E3DA', bubble: '#F1E8D6',
    }
    const D = {
      page: '#0A1120', side: '#0F182A', card: '#141E33', input: '#18233A',
      text: '#EDF0F5', sub: '#C3CAD6', muted: '#97A1B2', border: '#233049',
      accent: '#8FB4E8', accentHover: '#A9C6EE', onAccent: '#0A1120',
      gold: '#E3B25E', selected: '#1D2B47', hover: '#1A2540', bubble: '#24345A',
    }
    const p = (light, dark) => ({ light, dark })
    const glass = (hex, a) => {
      const n = parseInt(hex.slice(1), 16)
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`
    }

    // 底色透明度：越小山越清楚。DSH 会在后面追加自己的样式表盖掉令牌，
    // 所以除了 overrideTokens，下面的 CSS 还用更高优先级的选择器再写一遍（参考 dsh-wallpaper 的做法）。
    const SEE = { page: { light: 0.32, dark: 0.42 }, side: { light: 0.62, dark: 0.68 } }

    const tokens = {
      // 底层半透明，让雪山背景透出来；卡片、输入框保持实色，字始终清楚
      '--dsw-alias-bg-base': p(glass(L.page, SEE.page.light), glass(D.page, SEE.page.dark)),
      '--dsw-specific-sidebar-fill': p(glass(L.side, SEE.side.light), glass(D.side, SEE.side.dark)),
      '--dsw-alias-bg-layer-1': p(L.card, D.card),
      '--dsw-alias-bg-layer-2': p(L.card, D.card),
      '--dsw-alias-bg-layer-3': p(L.card, D.card),
      '--dsw-alias-bg-overlay': p(L.card, D.card),
      '--dsw-alias-bg-module-platform': p(L.input, D.input),
      '--dsw-alias-bg-multi-select': p(L.selected, D.selected),
      '--dsw-alias-bg-document-preview': p(L.side, D.page),
      '--dsw-alias-bg-document-selection': p('rgba(47,95,158,0.24)', 'rgba(143,180,232,0.26)'),

      '--dsw-alias-border-l1': p(L.border, D.border),
      '--dsw-alias-border-l2': p(L.border, D.border),
      '--dsw-alias-border-l3': p(L.border, D.border),
      '--dsw-alias-border-l4': p(L.border, D.border),
      '--dsw-elevation-stroke-color': p(L.border, D.border),

      '--dsw-alias-brand-primary': p(L.accent, D.accent),
      '--dsw-alias-brand-primary-invert': p(L.onAccent, D.onAccent),
      '--dsw-alias-brand-text': p(L.accent, D.accent),
      '--dsw-alias-link': p(L.accent, D.accent),

      '--dsw-alias-label-primary': p(L.text, D.text),
      '--dsw-alias-label-secondary': p(L.sub, D.sub),
      '--dsw-alias-label-tertiary': p(L.muted, D.muted),
      '--dsw-alias-label-caption': p(L.muted, D.muted),
      '--dsw-alias-label-deep-diving': p(L.gold, D.gold),
      '--dsw-alias-label-deep-diving-shimmer': p(L.gold, D.gold),
      '--dsw-alias-menu-icon': p(L.sub, D.sub),

      '--dsw-alias-interactive-bg-hover': p(L.hover, D.hover),
      '--dsw-alias-interactive-bg-hover-solid': p(L.hover, D.hover),
      '--dsw-alias-interactive-bg-hover-accent': p(L.selected, D.selected),
      '--dsw-alias-interactive-bg-active': p(L.selected, D.selected),

      '--dsw-alias-button-primary-fill': p(L.accent, D.accent),
      '--dsw-alias-button-primary-hover': p(L.accentHover, D.accentHover),
      '--dsw-alias-button-info-fill': p(L.accent, D.accent),
      '--dsw-alias-button-info-hover': p(L.accentHover, D.accentHover),
      '--dsw-alias-button-elevated-fill': p(L.card, D.card),
      '--dsw-alias-button-floating-fill': p(L.card, D.input),
      '--dsw-alias-button-ghost-active-border': p(L.accent, D.accent),

      '--dsw-alias-markdown-code-block': p('#F2EEE7', '#111A2C'),
      '--dsw-alias-markdown-code-block-banner': p(L.side, D.input),
      '--dsw-alias-markdown-inline-code': p('#EAE4D9', '#1C2740'),
      '--dsw-alias-markdown-citation': p(L.selected, D.input),

      '--dsw-alias-state-business-primary': p(L.accent, D.accent),
      '--dsw-alias-state-warn-primary': p(L.gold, D.gold),
      '--dsw-alias-state-success-primary': p('#3C8459', '#6CC08B'),
      '--dsw-alias-state-error-primary': p('#B83A2E', '#EF7A6D'),

      '--dsw-specific-sidebar-nav-item-active': p(L.selected, D.selected),
      '--dsw-specific-sidebar-nav-item-active-accent': p(L.accent, D.accent),
      '--dsw-specific-input-major': p(L.input, D.input),
      '--dsw-specific-bubble': p(L.bubble, D.bubble),
      '--dsw-specific-bubble-highlight': p(L.selected, D.selected),
      '--dsw-alias-settings-card-fill': p(L.card, D.card),
      '--dsw-alias-settings-card-stroke': p(L.border, D.border),
      '--dsw-alias-scrollbar-bg-l1': p('#CFC7B9', '#2B3955'),
      '--dsw-alias-scrollbar-hover-l1': p('#B5AC9C', '#3A4B6E'),
    }

    // ---- 背景层与桌宠样式 ------------------------------------------------------
    const CSS = `
body[${FLAG}]{--dsw-alias-bg-base:${glass(L.page, SEE.page.light)};--dsw-specific-sidebar-fill:${glass(L.side, SEE.side.light)}}
body[data-ds-dark-theme][${FLAG}]{--dsw-alias-bg-base:${glass(D.page, SEE.page.dark)};--dsw-specific-sidebar-fill:${glass(D.side, SEE.side.dark)}}
html,body[${FLAG}]{background:transparent}
#${LAYER_ID}{position:fixed;inset:0;z-index:-1;pointer-events:none;-webkit-app-region:initial!important}
#${LAYER_ID} img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .6s ease}
#${LAYER_ID} .zf-dark{opacity:0}
body[data-ds-dark-theme] #${LAYER_ID} .zf-light{opacity:0}
body[data-ds-dark-theme] #${LAYER_ID} .zf-dark{opacity:1}
[data-chat-running] [data-zf-label]{font-size:0!important}
[data-chat-running] [data-zf-label]::before{content:attr(data-zf-label);font-size:var(--zf-fs,14px)}
[data-chat-running] [data-zf-label]::after{content:none!important}
#${PET_ID}{position:fixed;right:28px;bottom:132px;z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:4px;
  user-select:none;-webkit-user-select:none;cursor:grab;-webkit-app-region:no-drag;touch-action:none}
#${PET_ID}.zf-drag{cursor:grabbing}
#${PET_ID} img{width:104px;height:149px;display:block;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(10,17,32,.18))}
#${PET_ID} .zf-say{font:500 12.5px/18px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;padding:4px 12px;border-radius:12px;max-width:180px;text-align:center;
  background:var(--dsw-alias-bg-layer-1,#F9F7F3);color:var(--dsw-alias-label-primary,#131B2A);box-shadow:0 4px 14px rgba(10,17,32,.16);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#${PET_ID} .zf-x{position:absolute;top:-6px;right:-6px;width:18px;height:18px;border-radius:50%;border:0;font:12px/18px sans-serif;cursor:pointer;opacity:0;transition:opacity .2s;
  background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-secondary,#384255);box-shadow:0 2px 6px rgba(10,17,32,.2)}
#${PET_ID}:hover .zf-x{opacity:1}
#zhufeng-pet-call{position:fixed;right:18px;bottom:132px;z-index:2147482000;width:34px;height:34px;border-radius:50%;border:0;cursor:pointer;font-size:16px;
  background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 4px 12px rgba(10,17,32,.2);-webkit-app-region:no-drag}
`
    const IDLE_LINES = ['一起向上！', '我在这儿陪你～', '今天也向上一点点', '有事随时叫我', '看见更大的世界']
    const TAP_LINES = ['嘿嘿，被你发现啦', '一起向上！', '今天的课备好了吗？', '把一技之长卖到线上～', '我是珠小峰，请多关照']
    const pick = (list) => list[Math.floor(Math.random() * list.length)]

    function ensureStyle() {
      let style = document.getElementById(STYLE_ID)
      if (!style) {
        style = document.createElement('style')
        style.id = STYLE_ID
        style.textContent = CSS
      }
      if (document.head.lastElementChild !== style) document.head.append(style)
    }

    function ensureScene() {
      if (document.getElementById(LAYER_ID)) return
      const layer = document.createElement('div')
      layer.id = LAYER_ID
      layer.setAttribute('aria-hidden', 'true')
      for (const mode of ['light', 'dark']) {
        const img = document.createElement('img')
        img.className = `zf-${mode}`
        img.alt = ''
        img.src = `${ART}/scene-${mode}.svg`
        layer.append(img)
      }
      document.body.prepend(layer)
      document.body.setAttribute(FLAG, '1')
    }

    function readJson(key) {
      try { return JSON.parse(localStorage.getItem(key) || 'null') } catch (err) { return null }
    }
    function writeJson(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)) } catch (err) {}
    }

    function mountPet() {
      if (readJson(HIDE_KEY) === true) return mountCall()
      document.getElementById('zhufeng-pet-call')?.remove()
      if (document.getElementById(PET_ID)) return document.getElementById(PET_ID)
      const pet = document.createElement('div')
      pet.id = PET_ID
      pet.setAttribute('role', 'img')
      const img = document.createElement('img')
      img.alt = '珠小峰'
      img.src = `${ART}/idle.svg`
      const say = document.createElement('div')
      say.className = 'zf-say'
      say.textContent = '一起向上！'
      const close = document.createElement('button')
      close.className = 'zf-x'
      close.type = 'button'
      close.title = '让珠小峰去休息'
      close.textContent = '×'
      close.addEventListener('pointerdown', (e) => e.stopPropagation())
      close.addEventListener('click', () => { writeJson(HIDE_KEY, true); pet.remove(); mountCall() })
      pet.append(close, img, say)

      const pos = readJson(POS_KEY)
      if (pos && Number.isFinite(pos.right) && Number.isFinite(pos.bottom)) {
        pet.style.right = `${Math.max(0, pos.right)}px`
        pet.style.bottom = `${Math.max(0, pos.bottom)}px`
      }

      // 拖动；没拖动就算点了一下，说一句话
      let start = null
      pet.addEventListener('pointerdown', (e) => {
        const r = pet.getBoundingClientRect()
        start = { x: e.clientX, y: e.clientY, right: innerWidth - r.right, bottom: innerHeight - r.bottom, moved: false }
        pet.setPointerCapture(e.pointerId)
      })
      pet.addEventListener('pointermove', (e) => {
        if (!start) return
        const dx = e.clientX - start.x, dy = e.clientY - start.y
        if (!start.moved && Math.hypot(dx, dy) < 4) return
        start.moved = true
        pet.classList.add('zf-drag')
        pet.style.right = `${Math.min(innerWidth - 60, Math.max(0, start.right - dx))}px`
        pet.style.bottom = `${Math.min(innerHeight - 80, Math.max(0, start.bottom - dy))}px`
      })
      pet.addEventListener('pointerup', () => {
        if (!start) return
        pet.classList.remove('zf-drag')
        if (start.moved) writeJson(POS_KEY, { right: parseFloat(pet.style.right), bottom: parseFloat(pet.style.bottom) })
        else { say.textContent = pick(TAP_LINES); tapUntil = Date.now() + 3000 }
        start = null
      })
      document.body.append(pet)
      return pet
    }

    function mountCall() {
      if (document.getElementById('zhufeng-pet-call')) return null
      const call = document.createElement('button')
      call.id = 'zhufeng-pet-call'
      call.type = 'button'
      call.title = '叫珠小峰回来'
      call.textContent = '🐾'
      call.addEventListener('click', () => { writeJson(HIDE_KEY, false); call.remove(); mountPet() })
      document.body.append(call)
      return null
    }

    // 把主机给的心情按时间往下走：收到 → 思考，搞定/疑惑 → 待机
    function settle(state) {
      const age = (state.now || Date.now()) - (state.at || 0)
      if (state.mood === 'received' && age > 1600) return { mood: 'thinking', line: '让我想想…' }
      if ((state.mood === 'done' || state.mood === 'confused') && age > 12000) return { mood: 'idle', line: null }
      if (state.mood === 'idle' && state.line === '好，先停下' && age > 8000) return { mood: 'idle', line: null }
      return state
    }

    let tapUntil = 0
    let shown = { mood: 'idle', line: '一起向上！' }

    function render(state) {
      const pet = document.getElementById(PET_ID)
      if (!pet) return
      const next = settle(state)
      const line = next.line ?? (shown.mood === 'idle' && shown.line ? shown.line : pick(IDLE_LINES))
      if (next.mood !== shown.mood) {
        pet.querySelector('img').src = `${ART}/${next.mood}.svg`
        pet.querySelector('img').alt = `珠小峰：${line}`
      }
      if (Date.now() > tapUntil && (next.mood !== shown.mood || line !== shown.line)) {
        pet.querySelector('.zf-say').textContent = line
      }
      shown = { mood: next.mood, line }
    }

    // ---- 运行状态行：「深度求索中，用时 58秒 ···」→「架设路绳 58秒 ···」 --------------------
    // 文字归 DSH 所有、每秒重写，这里不碰它：只给文字元素加 data-zf-label，再用 CSS 把原文换成登山用语。
    const CLIMB_WORDS = ['攀登中', '破冰前行', '架设路绳', '向上突击', '冲顶中', '扎营整备', '穿越冰川', '登顶在望']
    const WORD_MS = 8000
    let word = pick(CLIMB_WORDS)
    let wordAt = Date.now()

    function climbLabel(hostText) {
      if (Date.now() - wordAt > WORD_MS) {
        let next = pick(CLIMB_WORDS)
        if (next === word) next = CLIMB_WORDS[(CLIMB_WORDS.indexOf(word) + 1) % CLIMB_WORDS.length]
        word = next
        wordAt = Date.now()
      }
      const text = String(hostText || '').trim()
      // 中文「…用时 2分7秒 ···」，英文「… for 2m 7s ···」，其他语言取第一个数字起的部分
      const m = text.match(/用时\s*(.+?)\s*[·.…]*$/) || text.match(/\bfor\s+(.+?)\s*[·.…]*$/i) || text.match(/(\d.*?)\s*[·.…]*$/)
      return m ? `${word} ${m[1]} ···` : `${word}…`
    }

    function decorateRunning() {
      const rows = document.querySelectorAll('[data-chat-running]')
      for (const row of rows) {
        const spans = row.querySelectorAll('[data-shimmer] [class*="text"]')
        if (spans.length === 0) continue
        const base = Array.from(spans).find((el) => !el.hasAttribute('data-shimmer-text')) || spans[0]
        const host = base.hasAttribute('data-shimmer-text') ? base.getAttribute('data-shimmer-text') : base.textContent
        const label = climbLabel(host)
        for (const el of spans) {
          if (!el.style.getPropertyValue('--zf-fs') && el.parentElement) {
            el.style.setProperty('--zf-fs', getComputedStyle(el.parentElement).fontSize)
          }
          if (el.getAttribute('data-zf-label') !== label) el.setAttribute('data-zf-label', label)
        }
      }
    }

    function apply(ctx) {
      try {
        if (ctx.theme && typeof ctx.theme.overrideTokens === 'function') {
          ctx.effect(() => ctx.theme.overrideTokens(PACKAGE, tokens), 'zhufeng-theme: palette')
        }
      } catch (err) {
        console.warn('[zhufeng-theme] palette not applied:', err)
      }

      ctx.effect(() => {
        let stopped = false
        let timer = null
        const tick = async () => {
          if (stopped) return
          try {
            ensureStyle()
            ensureScene()
            if (readJson(HIDE_KEY) !== true) mountPet()
            if (document.visibilityState === 'visible' && document.getElementById(PET_ID)) {
              const res = await fetch('/zhufeng/state', { cache: 'no-store' })
              if (res.ok) render(await res.json())
            }
          } catch (err) {}
          if (!stopped) timer = setTimeout(tick, 1000)
        }
        tick()
        return () => {
          stopped = true
          clearTimeout(timer)
          document.getElementById(PET_ID)?.remove()
          document.getElementById('zhufeng-pet-call')?.remove()
          document.getElementById(LAYER_ID)?.remove()
          document.getElementById(STYLE_ID)?.remove()
          document.body.removeAttribute(FLAG)
        }
      }, 'zhufeng-theme: scene and pet')

      ctx.effect(() => {
        let queued = false
        const run = () => { queued = false; try { decorateRunning() } catch (err) {} }
        const observer = new MutationObserver(() => {
          if (queued) return
          queued = true
          requestAnimationFrame(run)
        })
        // 只看文字和节点变化，不看属性，避免自己加的属性又触发自己
        observer.observe(document.body, { childList: true, subtree: true, characterData: true })
        const timer = setInterval(run, 1000)
        run()
        return () => {
          observer.disconnect()
          clearInterval(timer)
          for (const el of document.querySelectorAll('[data-zf-label]')) el.removeAttribute('data-zf-label')
        }
      }, 'zhufeng-theme: climbing status words')
    }

    return { name: 'dsh-zhufeng-theme-client', inject: ['theme'], apply }
  },
})
