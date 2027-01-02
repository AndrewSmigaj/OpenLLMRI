// The README's pictures of the app, taken in the rooms (docs/plans/new-app-step-13.md, step 6).
// Seven pictures, 1600 wide, written into docs/images/ under the names README.md uses:
//   app-entrance-hall                   the hall's map with a room chosen
//   app-observatory-tank                the observatory on the tank lens, a node chosen
//   app-observatory-lit-path            one aquarium sentence's path lit, with the 3-D view
//   app-workshop-validation             the lens workshop's bench with a lens's validation open
//   app-workshop-axes                   the axes analysis of the single-word lens
//   app-workshop-preview                the new-lens form with a one-layer preview of L6
//   app-observatory-colour-fingerprint  two axes in one colour, and the expert fingerprint
//
// Run it with the Playwright tool's "run code" call (filename: this file) with the backend (no model
// needed), the app and the MUD all running, and nobody logged in to the terminal. It starts one job, the
// one-layer preview, which is small and saves nothing. It waits for the page's own state: the
// pickers naming the lens, the charts drawn, no request to the backend still out. It returns one
// line per picture: the file, the address, and anything the page refused or reported. A picture
// whose page did not reach its state is still taken, and its line starts with NOT AS MEANT.
// The README is public: look at every picture before it is committed, and keep a capture's own
// text and the terminal's lines free of anything private.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/docs/images'
  const ONLY = null // a pattern, for chosen pictures alone
  const TANK = { session: 'session_1434a9be', lens: 'tank-k5-n15', node: 'L13C1', sentence: 'probe_b2c9153e' }
  const WORDS = { session: 'session_8f536bea', lens: 'words-k8-n15-tuned' } // the single-word lens that has an axes analysis
  const ANIMALS = { session: 'session_6e485e10', lens: 'animals-k8-n15', layer: 6, axis: 'tokens' }
  const FRAMING = { session: 'session_673360a5', lens: 'framing-k4-auto-levels', hue: 'label', light: 'voice', of: 'axis:label=roleplay', minus: 'axis:label=factual' }

  const lines = []
  const errors = []
  const refused = []
  const EVERY_PAGE = /jStat|npmjs\.com\/package\/jstat|geo3D exists|WebSocket is closed before the connection is established/
  const out = new Set()
  let moved = Date.now()
  const counted = r => r.url().startsWith(API) && !r.url().includes('/api/app/events')
  const back = r => { if (out.delete(r)) moved = Date.now() }
  page.on('request', r => { if (counted(r)) { out.add(r); moved = Date.now() } })
  page.on('requestfinished', back)
  page.on('requestfailed', back)
  page.on('pageerror', e => errors.push(String(e).replace(/\s+/g, ' ').slice(0, 160)))
  page.on('console', m => { if (m.type() === 'error' && !EVERY_PAGE.test(m.text())) errors.push(m.text().replace(/\s+/g, ' ').slice(0, 160)) })
  page.on('response', r => { if (r.status() >= 400) refused.push(`${r.status()} ${new URL(r.url()).pathname}`) })

  const until = async (test, note, ms = 25000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? await note() : note)
      await page.waitForTimeout(150)
    }
  }
  const where = () => { const u = new URL(page.url()); return u.pathname + u.search }
  const go = async address => { out.clear(); moved = Date.now(); await page.goto(`${APP}${address}`) }
  const quiet = () => until(() => out.size === 0 && Date.now() - moved >= 900, () => `${out.size} requests were still out`, 40000)
  const loaded = () => until(async () => (await page.getByText(/^Loading\b/).count()) === 0, 'the page still says it is loading')
  const capturePicker = () => page.locator('label', { hasText: /^Capture/ }).first().locator('select')
  const lensPicker = () => page.locator('label', { hasText: /^Lens/ }).first().locator('select')
  const reads = (session, lens) => until(async () => (await capturePicker().count()) > 0 && (await capturePicker().inputValue()) === session
    && (lens === null || (await lensPicker().inputValue()) === `lens:${lens}`), 'the pickers do not name the capture and the lens')
  const drawn = (within, least, note, ms = 30000) => until(async () => (await within.locator('canvas').count()) >= least, note, ms)
  const view = (room, keys) => `/rooms/${room}?${Object.entries(keys).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`
  // The terminal as the welcome screen leaves it: a picture is not taken with somebody logged in
  const nobody = async () => {
    const line = (await page.getByText('MUD terminal').locator('..').innerText()).replace(/\s+/g, ' ')
    if (/guest|visitor|researcher/i.test(line)) throw new Error(`somebody is logged in to the terminal: "${line.slice(0, 80)}"`)
  }
  // A folding panel of the workshop's bench, by the start of its title line
  const bench = () => page.locator('[data-panel][id="bench"]')
  const panel = title => bench().locator('button[aria-expanded][data-state]').filter({ hasText: new RegExp(`^▸\\s*${title}`) }).locator('xpath=../..')

  const picture = async (file, size, ready, settle = 1800) => {
    if (ONLY && !ONLY.test(file)) return
    await page.setViewportSize(size)
    const errorsBefore = errors.length
    const refusedBefore = refused.length
    let fault = ''
    try {
      await ready()
      await loaded()
      await quiet()
      await nobody()
    } catch (e) {
      fault = `NOT AS MEANT (${String(e.message || e).split('\n')[0].slice(0, 200)}) `
    }
    await page.mouse.move(6, 6)
    await page.waitForTimeout(settle)
    await page.screenshot({ path: `${SHOTS}/${file}.png` })
    const said = [...new Set(errors.slice(errorsBefore))]
    const no = [...new Set(refused.slice(refusedBefore))]
    lines.push(`${fault}${file}.png | ${size.width}x${size.height} | ${where()}`
      + `${no.length ? ` | refused: ${no.join(', ')}` : ''}${said.length ? ` | errors: ${said.join(' ;; ')}` : ''}`)
  }

  await picture('app-entrance-hall', { width: 1600, height: 1000 }, async () => {
    await go('/rooms/entrance_hall?pick=observatory')
    await page.getByRole('heading', { level: 1, name: 'Entrance hall', exact: true }).waitFor({ timeout: 25000 })
    await page.getByRole('button', { name: 'Go in', exact: true }).waitFor({ timeout: 25000 })
  }, 900)

  await picture('app-observatory-tank', { width: 1600, height: 1000 }, async () => {
    await go(view('observatory', { session: TANK.session, lens: TANK.lens, zoom: 24, sel: TANK.node }))
    await reads(TANK.session, TANK.lens)
    await drawn(page, 2, 'the charts are not drawn')
  })

  await picture('app-observatory-lit-path', { width: 1600, height: 1000 }, async () => {
    await go(view('observatory', { session: TANK.session, lens: TANK.lens, zoom: 24, sel: `probe:${TANK.sentence}` }))
    await reads(TANK.session, TANK.lens)
    await drawn(page, 3, 'the charts and the 3-D view are not drawn')
  })

  await picture('app-workshop-validation', { width: 1600, height: 1240 }, async () => {
    await go(view('lens_workshop', { session: TANK.session, lens: TANK.lens, open: 'validation' }))
    await reads(TANK.session, TANK.lens)
    await page.getByRole('button', { name: 'Fold Lenses', exact: true }).click()
    await drawn(panel('Validation'), 3, 'the validation charts are not drawn')
  })

  await picture('app-workshop-axes', { width: 1600, height: 1240 }, async () => {
    await go(view('lens_workshop', { session: WORDS.session, lens: WORDS.lens, open: 'axes' }))
    await reads(WORDS.session, WORDS.lens)
    await drawn(panel('Axes'), 2, 'the axes charts are not drawn')
    await panel('Axes').evaluate(el => el.scrollIntoView({ block: 'start' }))
  })

  await picture('app-workshop-preview', { width: 1600, height: 1000 }, async () => {
    await go(view('lens_workshop', { session: ANIMALS.session, lens: ANIMALS.lens, open: 'build preview' }))
    await reads(ANIMALS.session, ANIMALS.lens)
    const preview = page.getByRole('region', { name: 'Preview one layer' })
    await preview.waitFor({ timeout: 25000 })
    const layer = preview.getByRole('textbox', { name: 'Layer, typed', exact: true }).first()
    await layer.fill(String(ANIMALS.layer))
    await layer.press('Enter')
    await preview.getByRole('button', { name: 'Preview', exact: true }).click()
    await preview.getByRole('button', { name: `Use for L${ANIMALS.layer}`, exact: true }).waitFor({ timeout: 240000 })
    await preview.locator('label', { hasText: /^Colour by/ }).locator('select').selectOption(ANIMALS.axis)
    await drawn(preview, 1, 'the preview has no 3-D view')
    await panel('New lens').evaluate(el => el.scrollIntoView({ block: 'start' })).catch(() => {})
  }, 2500)

  await picture('app-observatory-colour-fingerprint', { width: 1600, height: 1300 }, async () => {
    await go(view('observatory', { session: FRAMING.session, lens: FRAMING.lens, color: FRAMING.hue, color2: FRAMING.light, tab: 'experts' }))
    await reads(FRAMING.session, FRAMING.lens)
    await page.getByText('Fingerprint of').waitFor({ timeout: 25000 })
    const choices = page.locator('[data-panel][id="lower"] select')
    await choices.nth(0).selectOption(FRAMING.of)
    await choices.nth(1).selectOption(FRAMING.minus)
    await drawn(page, 3, 'the charts and the fingerprint are not drawn')
  })

  return lines.join('\n')
}
