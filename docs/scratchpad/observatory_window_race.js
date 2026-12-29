// Samples the observatory as it opens at an address that names a first layer in view (layer 3 of the
// framing lens, its attention row open), pressing nothing: the address's layer, the charts drawn, and the
// charts' sideways scroll position, every 30 ms for 12 s, five times. Read-only. Run it with the
// Playwright tool against the running app (http://localhost:5173); results of 2026-12-28 are in
// observatory_window_race.txt. One column of the charts was 171 px wide, so layer 3 is left=512.
async (page) => {
  const APP = 'http://localhost:5173'
  const out = []
  for (let round = 0; round < 5; round++) {
    await page.setViewportSize({ width: 1600, height: 900 })
    await page.goto(`${APP}/rooms/observatory?session=session_673360a5&lens=framing-k4-auto-levels&attn=framing-k4-auto-levels-attention&tab=experts&layer=3`)
    const states = []
    const start = Date.now()
    while (Date.now() - start < 12000) {
      const state = await page.evaluate(() => {
        const charts = document.querySelector('[data-panel][id="charts"]')
        const scroller = charts && [...charts.querySelectorAll('div')].find(div => /overflow-auto/.test(div.className))
        const layer = new URLSearchParams(location.search).get('layer')
        return `layer=${layer} canvases=${charts?.querySelectorAll('canvas').length ?? 0} left=${scroller ? Math.round(scroller.scrollLeft) : '-'} top=${scroller ? Math.round(scroller.scrollTop) : '-'} width=${scroller ? scroller.scrollWidth : '-'}/${scroller ? scroller.clientWidth : '-'}`
      })
      if (states[states.length - 1]?.state !== state) states.push({ at: Date.now() - start, state })
      await page.waitForTimeout(30)
    }
    out.push(states.length > 14 ? [...states.slice(0, 4), { skipped: states.length - 14 }, ...states.slice(-10)] : states)
  }
  return out
}
