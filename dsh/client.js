/**
 * dsh-zhufeng-theme — client half.
 *
 *  · 配色：珠峰色板写进 DSH 的 --dsw-* 浅色/深色令牌（日照金山 / 星夜珠峰）。
 *  · 背景：雪山场景铺在整个界面后面，壳层底色改成半透明，让山透出来。
 *  · 运行状态行：「深度求索中，用时 58秒」显示成「架设路绳 58秒」。
 *  · 珠小峰：右下角桌宠，跟着对话状态换表情；可拖动；点它说话；右键或 ⋯ 打开菜单：
 *      今日战报（完成轮数、工具次数、AI 干活时长、专注番茄、连续使用天数）、
 *      🍅 25 分钟专注、完成/确认系统通知、提示音、休息提醒、余额提醒、大小、复位。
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


    // ---- 样式 ----------------------------------------------------------------
    const FONT = '-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'
    const CARD = 'background:var(--dsw-alias-bg-layer-1,#F9F7F3);color:var(--dsw-alias-label-primary,#131B2A);box-shadow:0 8px 28px rgba(10,17,32,.18)'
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

#${PET_ID}{--zf-w:104px;position:fixed;right:28px;bottom:132px;z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:4px;
  user-select:none;-webkit-user-select:none;cursor:grab;-webkit-app-region:no-drag;touch-action:none;font-family:${FONT}}
#${PET_ID}[data-size="s"]{--zf-w:80px}
#${PET_ID}[data-size="l"]{--zf-w:136px}
#${PET_ID}.zf-drag{cursor:grabbing}
#${PET_ID} > img{width:var(--zf-w);height:calc(var(--zf-w) * 473 / 330);display:block;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(10,17,32,.18));transition:transform .25s ease}
#${PET_ID}[data-alert] > img{animation:zf-hop .6s ease-in-out 3}
@keyframes zf-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}}
#${PET_ID} .zf-say{font:500 12.5px/18px ${FONT};padding:4px 12px;border-radius:12px;max-width:200px;text-align:center;${CARD};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#${PET_ID}[data-alert] .zf-say{background:var(--dsw-alias-brand-primary,#2F5F9E);color:var(--dsw-alias-brand-primary-invert,#fff)}
#${PET_ID} .zf-tools{position:absolute;top:-4px;right:-8px;display:flex;flex-direction:column;gap:6px;opacity:0;transition:opacity .2s}
#${PET_ID}:hover .zf-tools,#${PET_ID}[data-open] .zf-tools{opacity:1}
#${PET_ID} .zf-tools button{width:22px;height:22px;border-radius:50%;border:0;font:13px/22px ${FONT};cursor:pointer;padding:0;${CARD}}

#zhufeng-panel{position:fixed;z-index:2147482001;width:272px;border-radius:16px;padding:14px 14px 10px;font:13px/20px ${FONT};${CARD};
  border:.5px solid var(--dsw-alias-border-l2,#DDD6CA);-webkit-app-region:no-drag}
#zhufeng-panel h4{margin:0 0 8px;font-size:14px;font-weight:600;display:flex;justify-content:space-between;align-items:baseline}
#zhufeng-panel h4 small{font-weight:400;color:var(--dsw-alias-label-tertiary,#566072);font-size:12px}
#zhufeng-panel .zf-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}
#zhufeng-panel .zf-stat{border-radius:10px;padding:6px 10px;background:var(--dsw-alias-interactive-bg-hover,#E8E3DA)}
#zhufeng-panel .zf-stat b{display:block;font-size:17px;line-height:22px;font-variant-numeric:tabular-nums}
#zhufeng-panel .zf-stat span{font-size:11.5px;color:var(--dsw-alias-label-secondary,#384255)}
#zhufeng-panel .zf-focus{width:100%;border:0;border-radius:10px;padding:7px 0;margin-bottom:8px;cursor:pointer;font:600 13px/20px ${FONT};
  background:var(--dsw-alias-button-primary-fill,#2F5F9E);color:var(--dsw-alias-brand-primary-invert,#fff)}
#zhufeng-panel .zf-focus[data-on]{background:var(--dsw-alias-state-warn-primary,#B8862F)}
#zhufeng-panel label{display:flex;justify-content:space-between;align-items:center;padding:4px 2px;cursor:pointer}
#zhufeng-panel label span small{display:block;font-size:11px;line-height:15px;color:var(--dsw-alias-label-tertiary,#566072)}
#zhufeng-panel input[type=checkbox]{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary,#2F5F9E);cursor:pointer}
#zhufeng-panel .zf-bal{display:flex;justify-content:space-between;align-items:center;border-radius:10px;padding:6px 10px;margin:-4px 0 10px;background:var(--dsw-alias-interactive-bg-hover,#E8E3DA)}
#zhufeng-panel .zf-bal b{font-size:15px;font-variant-numeric:tabular-nums}
#zhufeng-panel .zf-bal[data-low]{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#B83A2E) 14%,transparent)}
#zhufeng-panel .zf-bal[data-low] b{color:var(--dsw-alias-state-error-primary,#B83A2E)}
#zhufeng-panel .zf-bal span{font-size:11.5px;color:var(--dsw-alias-label-secondary,#384255)}
#zhufeng-panel input[type=number]{width:52px;padding:1px 4px;border-radius:6px;border:.5px solid var(--dsw-alias-border-l2,#DDD6CA);background:var(--dsw-specific-input-major,#fff);color:inherit;font:12px/18px ${FONT};text-align:right}
#zhufeng-panel .zf-row{display:flex;justify-content:space-between;align-items:center;padding:6px 2px 4px}
#zhufeng-panel .zf-seg{display:flex;border-radius:8px;overflow:hidden;background:var(--dsw-alias-interactive-bg-hover,#E8E3DA)}
#zhufeng-panel .zf-seg button{border:0;background:none;padding:2px 10px;font:12px/20px ${FONT};cursor:pointer;color:inherit}
#zhufeng-panel .zf-seg button[data-on]{background:var(--dsw-alias-button-primary-fill,#2F5F9E);color:var(--dsw-alias-brand-primary-invert,#fff)}
#zhufeng-panel .zf-foot{display:flex;justify-content:space-between;margin-top:6px;padding-top:8px;border-top:.5px solid var(--dsw-alias-border-l2,#DDD6CA)}
#zhufeng-panel .zf-foot button{border:0;background:none;cursor:pointer;color:var(--dsw-alias-label-secondary,#384255);font:12px/18px ${FONT};padding:0}
#zhufeng-pet-call{position:fixed;right:18px;bottom:132px;z-index:2147482000;width:34px;height:34px;border-radius:50%;border:0;cursor:pointer;font-size:16px;${CARD};-webkit-app-region:no-drag}
@media (prefers-reduced-motion: reduce){#${PET_ID}[data-alert] > img{animation:none}}
`

    // ---- 台词 ----------------------------------------------------------------
    const IDLE_LINES = ['一起向上！', '我在这儿陪你～', '今天也向上一点点', '有事随时叫我', '看见更大的世界']
    const TAP_LINES = [
      '一起向上！', '先完成，再完美', '内容就是最好的销售', '把一技之长卖到线上～', '今天的课备好了吗？',
      '一节好课，从一个好问题开始', '学员的结果，就是你的招牌', '把肚子里的干货倒出来吧', '慢慢来，比较快',
      '今天比昨天多走一步就好', '你讲的，正是别人需要的', '真诚是最好的套路', '我是珠小峰，请多关照',
    ]
    const pick = (list) => list[Math.floor(Math.random() * list.length)]

    function greeting() {
      const h = new Date().getHours()
      if (h < 6) return '夜深了，早点休息哦'
      if (h < 9) return '早上好！今天也一起向上'
      if (h < 12) return '上午好，状态正佳～'
      if (h < 14) return '中午啦，记得吃饭'
      if (h < 18) return '下午好，再冲一把！'
      if (h < 22) return '晚上好，辛苦啦'
      return '夜深了，别熬太晚哦'
    }

    // ---- 小工具 --------------------------------------------------------------
    function readJson(key) {
      try { return JSON.parse(localStorage.getItem(key) || 'null') } catch (err) { return null }
    }
    function writeJson(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)) } catch (err) {}
    }
    function dayKey() {
      const d = new Date()
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
    }
    function el(tag, props = {}, children = []) {
      const node = document.createElement(tag)
      for (const [k, v] of Object.entries(props)) {
        if (k === 'text') node.textContent = v
        else if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
        else if (v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v)
      }
      for (const child of children) if (child) node.append(child)
      return node
    }
    const mmss = (ms) => {
      const s = Math.max(0, Math.ceil(ms / 1000))
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
    }
    const minutes = (ms) => Math.round(ms / 60000)

    // ---- 设置（每台电脑自己记） -------------------------------------------------
    const SETTINGS_KEY = 'zhufeng-settings'
    const DEFAULTS = { notify: true, sound: true, rest: true, restMin: 50, size: 'm', greet: true, lowBalance: true, lowBalanceAt: 10 }
    let settings = { ...DEFAULTS, ...(readJson(SETTINGS_KEY) || {}) }
    function setSetting(key, value) {
      settings = { ...settings, [key]: value }
      writeJson(SETTINGS_KEY, settings)
    }

    // ---- 提示音：现场合成，不用音频文件 -----------------------------------------
    let audio = null
    function audioCtx() {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)()
        if (audio.state === 'suspended') audio.resume()
        return audio
      } catch (err) { return null }
    }
    // 浏览器要求先有一次点击才能出声：第一次点击页面时把声音准备好
    function primeAudio() { audioCtx() }

    function chime(kind) {
      if (!settings.sound) return
      const ac = audioCtx()
      if (!ac) return
      const notes = kind === 'done' ? [659.25, 830.61, 987.77] : kind === 'ask' ? [880, 880] : kind === 'rest' ? [523.25, 659.25] : [587.33, 783.99, 1046.5]
      const gap = kind === 'ask' ? 0.16 : 0.11
      notes.forEach((hz, i) => {
        const t = ac.currentTime + i * gap
        const osc = ac.createOscillator()
        const gain = ac.createGain()
        osc.type = 'sine'
        osc.frequency.value = hz
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015)
        gain.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'done' ? 1.2 : 0.5))
        osc.connect(gain).connect(ac.destination)
        osc.start(t)
        osc.stop(t + 1.3)
      })
    }

    // ---- 系统通知：只在你没看着 DSH 时弹 ------------------------------------------
    function away() {
      return document.visibilityState !== 'visible' || !document.hasFocus()
    }
    function notify(title, body) {
      if (!settings.notify || !away() || !('Notification' in window)) return
      try {
        if (Notification.permission === 'granted') new Notification(title, { body, silent: true })
      } catch (err) {}
    }
    function askNotifyPermission() {
      try {
        if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
      } catch (err) {}
    }

    // ---- 珠小峰本体 ------------------------------------------------------------
    let overlay = null           // 临时盖在主机状态之上的表情和台词：{ mood, line, until, alert }
    let shown = { mood: 'idle', line: '一起向上！' }
    let lastState = null
    let seen = null              // 已经提醒过的事件计数

    function say(mood, line, ms = 3500, alert = false) {
      overlay = { mood, line, until: Date.now() + ms, alert }
      paint()
    }

    function mountPet() {
      if (readJson(HIDE_KEY) === true) return mountCall()
      document.getElementById('zhufeng-pet-call')?.remove()
      const existing = document.getElementById(PET_ID)
      if (existing) return existing

      const img = el('img', { alt: '珠小峰', src: `${ART}/idle.svg` })
      const bubble = el('div', { class: 'zf-say', text: '一起向上！' })
      const stop = (e) => e.stopPropagation()
      const tools = el('div', { class: 'zf-tools' }, [
        el('button', { type: 'button', title: '菜单', text: '⋯', onpointerdown: stop, onclick: (e) => { e.stopPropagation(); togglePanel() } }),
        el('button', { type: 'button', title: '让珠小峰去休息', text: '×', onpointerdown: stop, onclick: (e) => { e.stopPropagation(); hidePet() } }),
      ])
      const pet = el('div', { id: PET_ID, role: 'img', 'data-size': settings.size }, [tools, img, bubble])

      const pos = readJson(POS_KEY)
      if (pos && Number.isFinite(pos.right) && Number.isFinite(pos.bottom)) {
        pet.style.right = `${Math.max(0, pos.right)}px`
        pet.style.bottom = `${Math.max(0, pos.bottom)}px`
      }

      // 拖动；没拖动就算点了一下：说一句话
      let start = null
      pet.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return
        primeAudio()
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
        placePanel()
      })
      pet.addEventListener('pointerup', () => {
        if (!start) return
        pet.classList.remove('zf-drag')
        if (start.moved) writeJson(POS_KEY, { right: parseFloat(pet.style.right), bottom: parseFloat(pet.style.bottom) })
        else say(shown.mood === 'idle' ? 'received' : shown.mood, pick(TAP_LINES))
        start = null
      })
      pet.addEventListener('contextmenu', (e) => { e.preventDefault(); togglePanel(true) })
      document.body.append(pet)
      return pet
    }

    function hidePet() {
      writeJson(HIDE_KEY, true)
      closePanel()
      document.getElementById(PET_ID)?.remove()
      mountCall()
    }

    function mountCall() {
      if (document.getElementById('zhufeng-pet-call')) return null
      document.body.append(el('button', {
        id: 'zhufeng-pet-call', type: 'button', title: '叫珠小峰回来', text: '🐾',
        onclick: () => { writeJson(HIDE_KEY, false); document.getElementById('zhufeng-pet-call')?.remove(); mountPet(); say('received', '我回来啦！') },
      }))
      return null
    }

    // ---- 番茄专注 --------------------------------------------------------------
    const FOCUS_KEY = 'zhufeng-focus'
    const FOCUS_MS = 25 * 60 * 1000
    function focusState() { return readJson(FOCUS_KEY) || { until: 0, day: '', done: 0 } }
    function focusDoneToday() { const f = focusState(); return f.day === dayKey() ? f.done : 0 }
    function startFocus() {
      const f = focusState()
      writeJson(FOCUS_KEY, { ...f, until: Date.now() + FOCUS_MS })
      say('cheer', '开始专注 25 分钟，冲！', 3000)
      renderPanel()
    }
    function stopFocus() {
      writeJson(FOCUS_KEY, { ...focusState(), until: 0 })
      say('idle', '好，先停一下', 2500)
      renderPanel()
    }
    function checkFocus() {
      const f = focusState()
      if (!f.until || Date.now() < f.until) return
      const done = (f.day === dayKey() ? f.done : 0) + 1
      writeJson(FOCUS_KEY, { until: 0, day: dayKey(), done })
      say('summit', `专注完成！今天第 ${done} 个番茄`, 10000, true)
      chime('focus')
      notify('珠小峰：专注完成 🍅', `今天第 ${done} 个番茄，起来活动 5 分钟吧`)
      renderPanel()
    }

    // ---- 休息提醒：你一直盯着 DSH 时才计时 ----------------------------------------
    let activeMs = 0
    let lastTick = Date.now()
    function checkRest() {
      const now = Date.now()
      const step = Math.min(5000, now - lastTick)
      lastTick = now
      if (!settings.rest) { activeMs = 0; return }
      if (!away()) activeMs += step
      if (activeMs >= settings.restMin * 60000) {
        activeMs = 0
        say('cheer', `已经连续 ${settings.restMin} 分钟啦，起来喝口水～`, 12000, true)
        chime('rest')
      }
    }

    // ---- 余额提醒 --------------------------------------------------------------
    // 第一次跌破提醒线时提醒；之后仍低于提醒线，每天再提醒一次；充值回到提醒线以上就重置。
    const BAL_KEY = 'zhufeng-balance-alert'
    const money = (b) => `${b.currency === 'CNY' ? '¥' : ''}${Number(b.amount).toFixed(2)}${b.currency === 'CNY' ? '' : ' ' + b.currency}`
    function isLow(b) { return !!b && settings.lowBalance && Number(b.amount) < Number(settings.lowBalanceAt) }
    function checkBalance(state) {
      const b = state.balance
      if (!b || !settings.lowBalance) return
      const mark = readJson(BAL_KEY) || { low: false, day: '' }
      if (!isLow(b)) { if (mark.low) writeJson(BAL_KEY, { low: false, day: '' }); return }
      if (mark.low && mark.day === dayKey()) return
      writeJson(BAL_KEY, { low: true, day: dayKey() })
      say('confused', `余额只剩 ${money(b)}，记得充值～`, 15000, true)
      chime('ask')
      notify('珠小峰：DeepSeek 余额不足', `余额只剩 ${money(b)}，低于你设的 ${settings.lowBalanceAt} 元提醒线`)
    }
    function balanceText(state) {
      if (state && state.balance) return money(state.balance)
      if (state && state.balanceError) return '读不到'
      return '查询中…'
    }

    // ---- 主机事件 → 提醒 -------------------------------------------------------
    function checkEvents(state) {
      const seq = state.seq || { done: 0, ask: 0, error: 0 }
      if (!seen) { seen = { ...seq }; return }
      if (seq.ask > seen.ask) {
        chime('ask')
        notify('珠小峰：需要你确认', '有一步操作在等你点头')
        say('confused', '这步需要你点个头～', 8000, true)
      } else if (seq.done > seen.done) {
        chime('done')
        notify('珠小峰：搞定啦 ✌️', '这一轮完成了，回来看看吧')
        if (away()) say('done', '搞定！快回来看看～', 12000, true)
      }
      seen = { ...seq }
    }

    // 把主机给的心情按时间往下走：收到 → 思考，搞定/疑惑 → 待机
    function settle(state) {
      const age = (state.now || Date.now()) - (state.at || 0)
      let next = { mood: state.mood, line: state.line }
      if (state.mood === 'received' && age > 1600) next = { mood: 'thinking', line: '让我想想…' }
      if ((state.mood === 'done' || state.mood === 'confused') && age > 12000 && !state.pendingAsk) next = { mood: 'idle', line: null }
      if (state.mood === 'idle' && state.line === '好，先停下' && age > 8000) next = { mood: 'idle', line: null }
      // 长任务陪伴：跑了 3 分钟以上
      if (state.running && ['thinking', 'reading', 'cheer'].includes(next.mood)) {
        const ran = (state.now || Date.now()) - state.running.since
        if (ran > 180000 && Math.floor(ran / 15000) % 2 === 1) next.line = `稳住，已攀登 ${minutes(ran)} 分钟`
      }
      return next
    }

    function paint() {
      const pet = document.getElementById(PET_ID)
      if (!pet) return
      if (pet.getAttribute('data-size') !== settings.size) pet.setAttribute('data-size', settings.size)
      let next = lastState ? settle(lastState) : { mood: 'idle', line: null }
      const f = focusState()
      if (f.until > Date.now() && next.mood === 'idle') next = { mood: 'idle', line: `🍅 专注中 ${mmss(f.until - Date.now())}` }
      let alert = false
      if (overlay && overlay.until > Date.now()) { next = { mood: overlay.mood, line: overlay.line }; alert = overlay.alert }
      else overlay = null
      const line = next.line ?? (shown.mood === 'idle' && shown.line && !shown.line.startsWith('🍅') ? shown.line : pick(IDLE_LINES))
      const img = pet.querySelector(':scope > img')
      if (next.mood !== shown.mood) img.src = `${ART}/${next.mood}.svg`
      img.alt = `珠小峰：${line}`
      if (line !== shown.line) pet.querySelector('.zf-say').textContent = line
      if (alert) pet.setAttribute('data-alert', '')
      else pet.removeAttribute('data-alert')
      shown = { mood: next.mood, line }
    }

    // ---- 菜单面板 --------------------------------------------------------------
    function closePanel() {
      document.getElementById('zhufeng-panel')?.remove()
      document.getElementById(PET_ID)?.removeAttribute('data-open')
    }
    function togglePanel(forceOpen = false) {
      if (document.getElementById('zhufeng-panel') && !forceOpen) return closePanel()
      renderPanel(true)
    }
    function placePanel() {
      const panel = document.getElementById('zhufeng-panel')
      const pet = document.getElementById(PET_ID)
      if (!panel || !pet) return
      const r = pet.getBoundingClientRect()
      const w = panel.offsetWidth, h = panel.offsetHeight
      let left = r.left - w - 10
      if (left < 8) left = Math.min(innerWidth - w - 8, r.right + 10)
      const top = Math.max(8, Math.min(innerHeight - h - 8, r.bottom - h))
      panel.style.left = `${left}px`
      panel.style.top = `${top}px`
    }

    function renderPanel(open = false) {
      let panel = document.getElementById('zhufeng-panel')
      if (!panel && !open) return
      const t = (lastState && lastState.today) || { turns: 0, tools: 0, runMs: 0, longestMs: 0 }
      const streak = (lastState && lastState.streak) || 0
      const f = focusState()
      const focusing = f.until > Date.now()

      const stat = (key, value, label) => el('div', { class: 'zf-stat' }, [el('b', { 'data-k': key, text: String(value) }), el('span', { text: label })])
      const toggle = (key, title, hint, onOn) => el('label', {}, [
        el('span', {}, [document.createTextNode(title), el('small', { text: hint })]),
        el('input', { type: 'checkbox', checked: settings[key], onchange: (e) => { setSetting(key, e.target.checked); if (e.target.checked && onOn) onOn() } }),
      ])
      const sizes = [['s', '小'], ['m', '中'], ['l', '大']].map(([id, label]) => el('button', {
        type: 'button', text: label, 'data-on': settings.size === id,
        onclick: () => { setSetting('size', id); paint(); renderPanel() },
      }))

      const next = el('div', { id: 'zhufeng-panel', role: 'dialog', 'aria-label': '珠小峰菜单' }, [
        el('h4', {}, [document.createTextNode('今日战报'), el('small', { 'data-k': 'streak', text: streakText(streak) })]),
        el('div', { class: 'zf-grid' }, [
          stat('turns', t.turns, '完成对话（轮）'),
          stat('tools', t.tools, '调用工具（次）'),
          stat('run', minutes(t.runMs), 'AI 干活（分钟）'),
          stat('focus', focusDoneToday(), '专注番茄（个）'),
        ]),
        el('div', { class: 'zf-bal', 'data-low': isLow(lastState && lastState.balance), title: (lastState && lastState.balanceError) || '' }, [
          el('span', { text: 'DeepSeek 余额' }),
          el('b', { 'data-k': 'balance', text: balanceText(lastState) }),
        ]),
        el('button', {
          class: 'zf-focus', type: 'button', 'data-on': focusing, 'data-k': 'focusBtn',
          text: focusText(f),
          onclick: () => { primeAudio(); focusing ? stopFocus() : startFocus() },
        }),
        toggle('notify', '完成提醒', '你切走时，任务完成或需要确认就弹通知', askNotifyPermission),
        toggle('sound', '提示音', '完成、确认、专注结束时轻轻响一声', () => { primeAudio(); chime('done') }),
        toggle('rest', '休息提醒', `连续使用 ${settings.restMin} 分钟提醒你喝水活动`),
        el('label', {}, [
          el('span', {}, [
            document.createTextNode('余额提醒'),
            el('small', {}, [
              document.createTextNode('低于 '),
              el('input', {
                type: 'number', min: '0', step: '1', value: String(settings.lowBalanceAt), 'aria-label': '余额提醒线（元）',
                onchange: (e) => {
                  const v = Number(e.target.value)
                  if (Number.isFinite(v) && v >= 0) { setSetting('lowBalanceAt', v); writeJson(BAL_KEY, null); if (lastState) checkBalance(lastState) }
                  renderPanel()
                },
              }),
              document.createTextNode(' 元时提醒你充值'),
            ]),
          ]),
          el('input', { type: 'checkbox', checked: settings.lowBalance, onchange: (e) => { setSetting('lowBalance', e.target.checked); writeJson(BAL_KEY, null); if (e.target.checked) askNotifyPermission(); renderPanel() } }),
        ]),
        el('div', { class: 'zf-row' }, [el('span', { text: '珠小峰大小' }), el('div', { class: 'zf-seg' }, sizes)]),
        el('div', { class: 'zf-foot' }, [
          el('button', { type: 'button', text: '复位到右下角', onclick: () => { writeJson(POS_KEY, null); const pet = document.getElementById(PET_ID); if (pet) { pet.style.right = ''; pet.style.bottom = '' } placePanel() } }),
          el('button', { type: 'button', text: '让它去休息', onclick: hidePet }),
        ]),
      ])
      if (panel) panel.replaceWith(next)
      else document.body.append(next)
      document.getElementById(PET_ID)?.setAttribute('data-open', '')
      placePanel()
    }

    function streakText(n) { return n > 0 ? `连续向上 ${n} 天` : '今天开始向上' }
    function focusText(f) { return f.until > Date.now() ? `结束专注（还剩 ${mmss(f.until - Date.now())}）` : '🍅 开始专注 25 分钟' }

    // 每秒只改数字和倒计时，不重建面板，免得吞掉正在进行的点击
    function updatePanel() {
      const panel = document.getElementById('zhufeng-panel')
      if (!panel) return
      const t = (lastState && lastState.today) || { turns: 0, tools: 0, runMs: 0 }
      const f = focusState()
      const values = {
        turns: t.turns, tools: t.tools, run: minutes(t.runMs), focus: focusDoneToday(),
        streak: streakText((lastState && lastState.streak) || 0), focusBtn: focusText(f),
        balance: balanceText(lastState),
      }
      const bal = panel.querySelector('.zf-bal')
      if (bal && bal.hasAttribute('data-low') !== isLow(lastState && lastState.balance)) renderPanel()
      for (const [key, value] of Object.entries(values)) {
        const node = panel.querySelector(`[data-k="${key}"]`)
        if (node && node.textContent !== String(value)) node.textContent = String(value)
      }
      const btn = panel.querySelector('[data-k="focusBtn"]')
      if (btn && btn.hasAttribute('data-on') !== f.until > Date.now()) renderPanel()
    }

    function onOutside(e) {
      const panel = document.getElementById('zhufeng-panel')
      if (!panel) return
      if (panel.contains(e.target) || document.getElementById(PET_ID)?.contains(e.target)) return
      closePanel()
    }
    function onKey(e) { if (e.key === 'Escape') closePanel() }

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
      const m = text.match(/用时\s*(.+?)\s*[·.…]*$/) || text.match(/\bfor\s+(.+?)\s*[·.…]*$/i) || text.match(/(\d.*?)\s*[·.…]*$/)
      return m ? `${word} ${m[1]} ···` : `${word}…`
    }

    function decorateRunning() {
      for (const row of document.querySelectorAll('[data-chat-running]')) {
        const spans = row.querySelectorAll('[data-shimmer] [class*="text"]')
        if (spans.length === 0) continue
        const base = Array.from(spans).find((node) => !node.hasAttribute('data-shimmer-text')) || spans[0]
        const host = base.hasAttribute('data-shimmer-text') ? base.getAttribute('data-shimmer-text') : base.textContent
        const label = climbLabel(host)
        for (const node of spans) {
          if (!node.style.getPropertyValue('--zf-fs') && node.parentElement) {
            node.style.setProperty('--zf-fs', getComputedStyle(node.parentElement).fontSize)
          }
          if (node.getAttribute('data-zf-label') !== label) node.setAttribute('data-zf-label', label)
        }
      }
    }

    // ---- 页面挂载 --------------------------------------------------------------
    function ensureStyle() {
      let style = document.getElementById(STYLE_ID)
      if (!style) style = el('style', { id: STYLE_ID, text: CSS })
      if (document.head.lastElementChild !== style) document.head.append(style)
    }

    function ensureScene() {
      if (document.getElementById(LAYER_ID)) return
      const layer = el('div', { id: LAYER_ID, 'aria-hidden': 'true' }, ['light', 'dark'].map((mode) =>
        el('img', { class: `zf-${mode}`, alt: '', src: `${ART}/scene-${mode}.svg` })))
      document.body.prepend(layer)
      document.body.setAttribute(FLAG, '1')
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
        let greeted = false
        document.addEventListener('pointerdown', onOutside, true)
        document.addEventListener('keydown', onKey)
        document.addEventListener('pointerdown', primeAudio, { once: true, capture: true })

        const tick = async () => {
          if (stopped) return
          try {
            ensureStyle()
            ensureScene()
            if (readJson(HIDE_KEY) !== true) mountPet()
            if (!greeted && settings.greet && document.getElementById(PET_ID)) {
              greeted = true
              const key = 'zhufeng-greeted'
              if (readJson(key) !== dayKey()) { writeJson(key, dayKey()); say('received', greeting(), 5000) }
            }
            const res = await fetch('/zhufeng/state', { cache: 'no-store' })
            if (res.ok) {
              lastState = await res.json()
              checkEvents(lastState)
              checkBalance(lastState)
            }
            checkFocus()
            checkRest()
            paint()
            updatePanel()
          } catch (err) {}
          if (!stopped) timer = setTimeout(tick, 1000)
        }
        tick()
        return () => {
          stopped = true
          clearTimeout(timer)
          document.removeEventListener('pointerdown', onOutside, true)
          document.removeEventListener('keydown', onKey)
          closePanel()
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
          for (const node of document.querySelectorAll('[data-zf-label]')) node.removeAttribute('data-zf-label')
        }
      }, 'zhufeng-theme: climbing status words')
    }

    return { name: 'dsh-zhufeng-theme-client', inject: ['theme'], apply }
  },
})
