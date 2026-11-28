import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'zhufeng-theme',
  component: 'Pane',
  requestId: 'xiaofeng',
  props: {
    title: '珠小峰',
    isFocused: false,
    bodyColumns: 40,
    placement: 'widget',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('珠小峰 reacts to a prompt and a tool call', async ($, on) => {
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 't' } }))
  on('session.surfaces', () => ({ value: ['desktop'] }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', () => ({ result: {} }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)

  await $.prompt.submit({ text: '你好' })
  expect((await ui.find({ type: 'Text', text: /收到/ }))?.text).toBe('收到！')

  await $.tool.call({ tool: 'Read', file_path: '/a.md' })
  expect((await ui.find({ type: 'Text', text: /想想/ }))?.text).toBe('让我想想…')
  await ui.unmount()
})
