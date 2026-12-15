/**
 * A page that embeds this preview (the Tiptap docs) talks to it with `postMessage`.
 * The preview sends `{ channel: 'tiptap-demo', type }` with `ready`, `source`, `document`
 * and `height`; the page sends `{ channel: 'tiptap-docs', type }` with `hello`, `theme` and `content`.
 */
const isEmbedded = window.parent !== window

export const post = (type, data = {}) => {
  if (isEmbedded) {
    window.parent.postMessage({ channel: 'tiptap-demo', type, ...data }, '*')
  }
}

/**
 * Posts the editor's document. As plain JSON: an attribute may hold a value `postMessage` can't
 * copy, which would drop the whole message.
 */
export const postDocument = (tab, editor) =>
  post('document', { tab, json: JSON.parse(JSON.stringify(editor.getJSON())) })

export const usesCollaboration = editor =>
  editor.extensionManager.extensions.some(extension => extension.name === 'collaboration')

const fromPage = event => event.source === window.parent && event.data?.channel === 'tiptap-docs'

/** A message listener that calls `handlers[type]` for each message from the page around the preview. */
export const pageMessages = handlers => event => {
  if (fromPage(event) && Object.hasOwn(handlers, event.data.type)) {
    handlers[event.data.type](event.data)
  }
}

// Frame heights the demo is measured at. Smaller than any demo with content of its own.
const PROBE_HEIGHTS = [0, 120]

// The bottom, so the margins of the first and last element count; 24px for the last one's
const demoHeight = (root, win) => Math.ceil(root.getBoundingClientRect().bottom + win.scrollY + 24)

/**
 * Measures the demo in small frames, since `100vh` in a demo follows the frame it is in. A demo
 * that grows with the small frame has no height of its own: it fills the frame it gets.
 * The frame is back at its height before the browser paints.
 */
const measure = (frame, root) => {
  const win = frame.contentWindow
  const inlineHeight = frame.style.height
  let heights = []

  try {
    heights = PROBE_HEIGHTS.map(probe => {
      frame.style.height = `${probe}px`

      return demoHeight(root, win)
    })
  } finally {
    frame.style.height = inlineHeight
  }

  const [smallest, small] = heights

  return small > smallest
    ? { height: win.innerHeight, fillsFrame: true }
    : { height: smallest, fillsFrame: false }
}

/**
 * Hides the `resize` events that measuring causes. The size is the same as before, and a demo that
 * changes its content on `resize` would be measured again and again.
 */
const hideMeasuring = win => {
  let width = win.innerWidth
  let height = win.innerHeight

  win.addEventListener(
    'resize',
    event => {
      if (win.innerWidth === width && win.innerHeight === height) {
        event.stopImmediatePropagation()
      }

      width = win.innerWidth
      height = win.innerHeight
    },
    { capture: true },
  )
}

const isSameSize = (a, b) =>
  a?.fillsFrame === b.fillsFrame && (b.fillsFrame || a.height === b.height)

/**
 * Calls `onSize` with `{ height, fillsFrame }` of the demo in `frame` once it settles, so a demo
 * that draws its charts in steps reports one height, not each step. Returns a function that stops
 * watching.
 */
export const watchSize = (frame, onSize) => {
  const win = frame.contentWindow
  const root = win.document.getElementById('app') ?? win.document.body
  let last = null
  let hasWaited = false
  let timeout = null

  // Not the empty page before the demo rendered its editor; a demo without one after 3s.
  // Not a page the frame has already left.
  const canMeasure = () =>
    root.ownerDocument === frame.contentDocument &&
    (hasWaited || root.querySelector('.ProseMirror, .tiptap'))

  const report = () => {
    if (!canMeasure()) {
      return
    }

    const size = measure(frame, root)

    if (!isSameSize(last, size)) {
      last = size
      onSize(size)
    }
  }

  const settle = () => {
    clearTimeout(timeout)
    timeout = setTimeout(report, 150)
  }

  const observer = new win.ResizeObserver(settle)
  // Content can grow inside a demo that is already as tall as its frame, which resizes nothing
  const mutations = new win.MutationObserver(settle)
  const fallback = setTimeout(() => {
    hasWaited = true
    report()
  }, 3000)

  hideMeasuring(win)
  // The page's minimum height would leave empty space to scroll below a short demo
  win.document.body.style.minHeight = '0'

  observer.observe(root)
  mutations.observe(root, { childList: true, subtree: true, characterData: true })
  settle()

  return () => {
    observer.disconnect()
    mutations.disconnect()
    clearTimeout(timeout)
    clearTimeout(fallback)
  }
}
