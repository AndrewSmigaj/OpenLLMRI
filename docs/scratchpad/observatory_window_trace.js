// Records what moves the observatory's charts sideways as the room opens at an address that names a
// first layer in view (layer 3 of the framing lens, its attention row open), pressing nothing. Beside
// the sampler of the same day (observatory_window_race.js) it records every scroll the page asks
// for (scrollTo, and scrollLeft or scrollTop set), with the lines of code that asked; every scroll
// event; every write to the address; and the scroller's own identity and sizes. The browser's
// processor is slowed (RATE times) so a busy machine's timing shows without loading the machine.
// Read-only. It opens a page of its own and closes it, so nothing is left behind in the walk's page.
// Run with the Playwright tool against the running app (http://localhost:5173).
async (page) => {
  const APP = 'http://localhost:5173'
  const ADDRESS = `${APP}/rooms/observatory?session=session_673360a5&lens=framing-k4-auto-levels&attn=framing-k4-auto-levels-attention&tab=experts&layer=3`
  const RATE = 4 // how many times slower the page's processor runs
  const ROUNDS = 10
  const MS = 15000
  const WANT = '3'

  const tab = await page.context().newPage()
  await tab.setViewportSize({ width: 1600, height: 900 })
  const client = await tab.context().newCDPSession(tab)
  await client.send('Emulation.setCPUThrottlingRate', { rate: RATE })
  await tab.addInitScript(() => {
    const t0 = performance.now()
    const log = (window.__trace = [])
    const at = () => Math.round(performance.now() - t0)
    const by = () => (new Error().stack || '').split('\n').slice(3, 6)
      .map(line => line.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+\//, '').replace(/\?[^:)]*/, '')).join(' < ')
    const isCharts = el => el instanceof Element && /overflow-auto/.test(String(el.className)) && !!el.closest('[data-panel][id="charts"]')
    const scrollTo = Element.prototype.scrollTo
    Element.prototype.scrollTo = function (...args) {
      if (isCharts(this)) log.push({ at: at(), what: 'asks scrollTo', note: `${JSON.stringify(args[0])} from left=${Math.round(this.scrollLeft)} content=${this.scrollWidth}/${this.clientWidth}`, by: by() })
      return scrollTo.apply(this, args)
    }
    for (const prop of ['scrollTop', 'scrollLeft']) {
      const d = Object.getOwnPropertyDescriptor(Element.prototype, prop)
      Object.defineProperty(Element.prototype, prop, {
        configurable: true,
        get: d.get,
        set(value) {
          if (isCharts(this)) log.push({ at: at(), what: `sets ${prop}`, note: `to ${Math.round(value)} from left=${Math.round(d.get.call(this))}`, by: by() })
          d.set.call(this, value)
        },
      })
    }
    document.addEventListener('scroll', event => {
      const el = event.target
      if (isCharts(el)) log.push({ at: at(), what: 'scroll event', note: `left=${Math.round(el.scrollLeft)} top=${Math.round(el.scrollTop)}` })
    }, true)
    for (const fn of ['pushState', 'replaceState']) {
      const original = history[fn]
      history[fn] = function (state, title, url) {
        log.push({ at: at(), what: `address ${fn}`, note: `layer=${new URL(String(url), location.href).searchParams.get('layer')}`, by: by() })
        return original.apply(this, arguments)
      }
    }
    for (const type of ['wheel', 'pointerdown', 'keydown', 'touchstart']) {
      document.addEventListener(type, () => log.push({ at: at(), what: `input ${type}`, note: '' }), true)
    }
    // the scroller itself: is it the same element, how wide is what it holds, how many charts are drawn
    const ids = new WeakMap()
    let count = 0
    let lastState = ''
    let lastPlace = ''
    setInterval(() => {
      const charts = document.querySelector('[data-panel][id="charts"]')
      const el = charts && [...charts.querySelectorAll('div')].find(div => /overflow-auto/.test(String(div.className)))
      if (!el) return
      if (!ids.has(el)) ids.set(el, ++count)
      const state = `scroller ${ids.get(el)} content=${el.scrollWidth}/${el.clientWidth} by ${el.scrollHeight}/${el.clientHeight} charts=${charts.querySelectorAll('canvas').length} address layer=${new URLSearchParams(location.search).get('layer')}`
      if (state !== lastState) { lastState = state; log.push({ at: at(), what: 'state', note: state }) }
      const place = `left=${Math.round(el.scrollLeft)} top=${Math.round(el.scrollTop)}`
      if (place !== lastPlace) { lastPlace = place; log.push({ at: at(), what: 'stands', note: place }) }
    }, 16)
  })

  const out = []
  for (let round = 1; round <= ROUNDS; round++) {
    await tab.goto(ADDRESS)
    await tab.waitForTimeout(MS)
    const { log, end } = await tab.evaluate(() => {
      const charts = document.querySelector('[data-panel][id="charts"]')
      const el = charts && [...charts.querySelectorAll('div')].find(div => /overflow-auto/.test(String(div.className)))
      return { log: window.__trace, end: { layer: new URLSearchParams(location.search).get('layer'), left: el ? Math.round(el.scrollLeft) : null, spacing: el ? (el.scrollWidth - 124) / 24 : null, charts: charts ? charts.querySelectorAll('canvas').length : 0 } }
    })
    // runs of the same kind of line (a glide's frames) are folded to their first and last
    const lines = []
    for (let i = 0; i < log.length; i++) {
      let j = i
      while (j + 1 < log.length && log[j + 1].what === log[i].what && ['scroll event', 'stands'].includes(log[i].what)) j++
      const entry = log[i]
      lines.push(`${String(entry.at).padStart(6)} ms  ${entry.what}: ${entry.note}${j > i ? `  …(${j - i} more)…  ${log[j].note} at ${log[j].at} ms` : ''}${entry.by ? `   [${entry.by}]` : ''}`)
      i = j
    }
    const charts = end.spacing ? Math.round(end.left / end.spacing) : null
    const verdict = (end.layer ?? '0') === WANT && charts === Number(WANT) ? 'as it should be'
      : `FAULT: the address says layer ${end.layer ?? '0 (none)'}, the charts stand at layer ${charts} (left=${end.left})`
    // a round that went right is told in one line, with what it went through; a faulty one whole
    const asks = log.filter(entry => entry.what === 'asks scrollTo' && !entry.note.startsWith('{"left":0,'))
    const jumps = log.filter(entry => entry.what === 'sets scrollTop')
    const late = asks.length > 0 && jumps.some(jump => jump.at > asks[0].at + 50) // the jump to the row came on a later draw than the glide
    const writes = log.filter(entry => entry.what.startsWith('address') && asks.length > 0 && entry.at > asks[0].at).length
    const through = `the glide asked for ${asks.length} time${asks.length === 1 ? '' : 's'}; the jump to the row ${late ? 'came on a later draw (the cut-short case)' : 'came with the glide'}; the address rewritten ${writes} time${writes === 1 ? '' : 's'}`
    out.push(`round ${round} (processor slowed ${RATE} times, ${end.charts} charts drawn): ${verdict}; ${through}${verdict.startsWith('FAULT') ? `\n${lines.join('\n')}` : ''}`)
  }
  await client.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  await tab.close()
  return out.join('\n\n')
}
