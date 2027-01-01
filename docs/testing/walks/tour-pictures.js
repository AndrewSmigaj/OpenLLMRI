// Every room, pictured (docs/plans/new-app-step-12.md, step 4). Each of the layout's rooms is
// opened from its address with nobody logged in, at 1600 by 900 and 1280 by 800, in walking order,
// and pictured into screens/new-app/tour/ as NN-<room>-<size>.png. The observatory and the lens
// workshop open on one saved lens; the polysemy lab opens on its own preset. Then the two old pages
// on the same capture and lens: Layers, which the observatory replaces, and Build, which the lens
// workshop replaces, with the two charts Build shares with the workshop (a tuned lens's search, and
// an axes analysis that is run). The library is pictured twice: as it opens, and at one section, which
// is the picture that goes on a page, since the shelf as it opens names the authors of the papers
// written here.
//
// Run it with the Playwright tool's "run code" call (filename: this file, or a copy with ONLY_SIZE
// set) with the backend (no model needed), the app and the MUD all running. It starts no job and writes
// nothing but pictures. It waits for the page's own state: the room's heading, the pickers naming
// the lens, the charts drawn, no request to the backend still out. It returns one line per picture:
// the file, the address, the terminal's line, and anything the page refused or reported.
// A picture whose page did not reach its state is still taken, and its line starts with NOT AS MEANT.
// Layers and Build go at the retirement (step 13), and their part of this script with them.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/tour'
  const ONLY_SIZE = null // '1600' or '1280', for one size alone
  const ONLY = null // a pattern, for chosen pictures alone: only the files whose name matches are taken
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
    .filter(size => !ONLY_SIZE || size.name === ONLY_SIZE)
  const VIEW = { session: 'session_1434a9be', lens: 'tank-k5-n15' } // the saved lens the polysemy lab opens too
  const TUNED = 'tank-k5-n15-tuned' // a lens with a search, for Build's tuning chart
  const AXES = { session: 'session_2be574c4', lens: 'objects-k3-n15-tuned' } // a lens whose axes analysis is run
  const SECTION = 'circuits' // the library's section pictured for a page: it holds no piece written here

  const lines = []
  const errors = []
  const refused = []
  // every page of the development server says these: two libraries' notices, and the terminal's first socket
  const EVERY_PAGE = /jStat|npmjs\.com\/package\/jstat|geo3D exists|WebSocket is closed before the connection is established/
  const out = new Set() // the requests to the backend still out; the app's event stream never ends and is left out
  let moved = Date.now()
  const counted = r => r.url().startsWith(API) && !r.url().includes('/api/app/events')
  const back = r => { if (out.delete(r)) moved = Date.now() }
  page.on('request', r => { if (counted(r)) { out.add(r); moved = Date.now() } })
  page.on('requestfinished', back)
  page.on('requestfailed', back)
  page.on('pageerror', e => errors.push(String(e).replace(/\s+/g, ' ').slice(0, 160)))
  page.on('console', m => { if (m.type() === 'error' && !EVERY_PAGE.test(m.text())) errors.push(m.text().replace(/\s+/g, ' ').slice(0, 160)) })
  page.on('response', r => { if (r.status() >= 400) refused.push(`${r.status()} ${new URL(r.url()).pathname}`) })

  const norm = text => text.replace(/\s+/g, ' ').trim()
  const until = async (test, note, ms = 25000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? await note() : note)
      await page.waitForTimeout(150)
    }
  }
  const get = async route => {
    const reply = await page.request.get(`${API}${route}`)
    if (!reply.ok()) throw new Error(`${route} answered ${reply.status()}`)
    return reply.json()
  }
  const where = () => { const u = new URL(page.url()); return u.pathname + u.search }
  const go = async address => { out.clear(); moved = Date.now(); await page.goto(address) }
  // no request to the backend out, and none come or gone for a moment
  const quiet = () => until(() => out.size === 0 && Date.now() - moved >= 900, () => `${out.size} requests were still out`, 30000)
  const loaded = () => until(async () => (await page.getByText(/^Loading\b/).count()) === 0, 'the page still says it is loading')
  const dock = async () => norm(await page.getByText('MUD terminal').locator('..').innerText())

  const { layout } = await get('/api/institute/layout')
  const shelf = await get('/api/library')
  const section = shelf.fields.flatMap(field => field.areas).find(area => area.id === SECTION)
  if (!section) throw new Error(`the library has no section ${SECTION}`)
  const hasPage = room => room.opens !== null && !room.corridor
  const onLens = room => room.opens === 'observatory' || room.opens === 'workshop'
  const address = room => `${APP}/rooms/${room.id}${onLens(room) ? `?session=${VIEW.session}&lens=${VIEW.lens}` : ''}`
  // A room's page is there: its name as the page's heading, or the line of a room with no page
  const opened = async room => {
    if (hasPage(room)) await page.getByRole('heading', { level: 1, name: room.name, exact: true }).waitFor({ timeout: 25000 })
    else await page.getByText(`The ${room.name.toLowerCase()} is ${room.corridor ? 'a way through' : 'a place'} in the MUD, with no page in the app.`, { exact: true }).waitFor({ timeout: 25000 })
    await loaded()
  }
  const capturePicker = () => page.locator('label', { hasText: /^Capture/ }).first().locator('select')
  const lensPicker = () => page.locator('label', { hasText: /^Lens/ }).first().locator('select')
  const reads = (session, lens) => until(async () => (await capturePicker().count()) > 0 && (await capturePicker().inputValue()) === session
    && (await lensPicker().inputValue()) === `lens:${lens}`, async () => `the pickers show "${await capturePicker().inputValue().catch(() => '')}" and "${await lensPicker().inputValue().catch(() => '')}", not ${session} and ${lens}`)
  const drawn = (least, note) => until(async () => (await page.locator('canvas').count()) >= least, note)

  // One picture: what must be there first, then the page at rest, the pointer out of the way
  const picture = async (file, ready, settle = 700) => {
    if (ONLY && !ONLY.test(file)) return
    const errorsBefore = errors.length
    const refusedBefore = refused.length
    let fault = ''
    try {
      await ready()
      await quiet()
    } catch (e) {
      fault = `NOT AS MEANT (${String(e.message || e).split('\n')[0].slice(0, 200)}) `
    }
    await page.mouse.move(6, 6)
    await page.waitForTimeout(settle)
    await page.screenshot({ path: `${SHOTS}/${file}.png` })
    const said = [...new Set(errors.slice(errorsBefore))]
    const no = [...new Set(refused.slice(refusedBefore))]
    lines.push(`${fault}${file}.png | ${where()} | ${await dock().catch(() => 'no terminal line')}`
      + `${no.length ? ` | refused: ${no.join(', ')}` : ''}${said.length ? ` | errors: ${said.join(' ;; ')}` : ''}`)
  }

  // Build's list of lenses: one lens's card, and a section of it opened with its chart in the window
  const card = name => page.locator('div.bg-white.border.border-gray-200.rounded.p-2')
    .filter({ has: page.getByText(name, { exact: true }) }).first()
  const build = async view => {
    await go(`${APP}/build?session=${view.session}&lens=${view.lens}`)
    await page.getByText('Lenses on this capture').waitFor({ timeout: 25000 })
    await card(view.lens).waitFor({ timeout: 25000 })
  }
  const opens = async (lens, button, charts) => {
    const c = card(lens)
    await c.getByRole('button', { name: button }).first().click()
    await until(async () => (await c.locator('canvas').count()) >= charts, `${lens}: the section drew fewer than ${charts} charts`)
    await c.locator('canvas').first().evaluate(el => el.scrollIntoView({ block: 'center' }))
  }

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })

    // ---- Every room, in walking order ----
    for (const [at, room] of layout.rooms.entries()) {
      const file = `${String(at + 1).padStart(2, '0')}-${room.id.replace(/_/g, '-')}-${size.name}`
      const lens = onLens(room) || room.opens === 'lab'
      await picture(file, async () => {
        await go(address(room))
        await opened(room)
        if (onLens(room)) await reads(VIEW.session, VIEW.lens)
        if (room.opens === 'lab') {
          const preset = await get(`/api/institute/labs/${room.id}`)
          await reads(preset.session_id, preset.lens)
        }
        if (room.opens === 'observatory' || room.opens === 'lab') await drawn(2, `${room.name}: its charts are not drawn`)
      }, lens ? 1800 : 700)
      if (room.opens === 'library') {
        await picture(`${String(at + 1).padStart(2, '0')}-${room.id}-${SECTION}-${size.name}`, async () => {
          await go(`${address(room)}?section=${SECTION}`)
          await opened(room)
          await page.getByRole('heading', { name: section.name, exact: true }).first().waitFor({ timeout: 25000 })
        })
      }
    }

    // ---- The two old pages, on the same capture and lens ----
    await picture(`layers-${size.name}`, async () => {
      await go(`${APP}/layers?session=${VIEW.session}&lens=${VIEW.lens}`)
      await drawn(2, 'Layers drew no charts')
    }, 1800)
    await picture(`build-${size.name}`, () => build(VIEW))
    await picture(`build-tuning-${size.name}`, async () => {
      await build(VIEW)
      await opens(TUNED, /^tuning/, 1)
    }, 1800)
    await picture(`build-axes-${size.name}`, async () => {
      await build(AXES)
      await opens(AXES.lens, /^axes/, 2)
    }, 1800)
  }
  return lines.join('\n')
}
