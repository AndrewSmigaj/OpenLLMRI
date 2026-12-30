// The library's walk (the new app's step 10, docs/plans/new-app-step-10.md): the library's page in a
// real browser against the real backend, at desktop and laptop sizes, with pictures into
// screens/new-app/library/walk/. Run it with the Playwright tool's "run code" call (filename: this
// file) while the backend (no model needed) and the app are up.
//
// What the shelf must hold, and in what order, is worked out here from the backend's own replies (GET
// /api/library, /api/library?q=…, /api/library/<id>, the layout and the studies), not from the app's
// code, and compared with the page: the sections and their counts, every section's pieces, every
// piece's card and digest, and what a search fits. A paper's file is asked for as the page asks for
// it; its size in bytes is returned (`papers`) to be compared with the file on disk, which a walk
// can't read.
//
// The walk reads the dock's line to know whether the MUD is up, and says so in its lines. With the MUD
// closed (its containers stopped) it walks the page only. With the MUD up it also walks in as a guest
// and types the library's commands: the terminal's last rows must be the end of what the backend's
// replies give, and the page must go where each command says. The walk only reads: it follows no link
// that leaves the app and writes nothing but pictures. It returns one line per check: ok, or what went
// wrong; and every request the backend refused.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/library/walk'
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const results = []
  const errors = []
  const refused = []
  const papers = {}
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('response', r => { if (r.status() >= 400) refused.push(`${r.status()} ${new URL(r.url()).pathname}`) })

  const expect = (condition, note) => { if (!condition) throw new Error(note) }
  const until = async (test, note, ms = 10000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? await note() : note)
      await page.waitForTimeout(150)
    }
  }
  const seen = (locator, note, least = 1, ms = 10000) => until(async () => (await locator.count()) >= least, note, ms)
  const path = () => new URL(page.url()).pathname
  const param = key => new URL(page.url()).searchParams.get(key)
  const where = () => { const u = new URL(page.url()); return u.pathname + u.search }
  const norm = text => String(text).replace(/\s+/g, ' ').trim()
  const squash = text => String(text).replace(/\s+/g, '')
  const same = (found, wanted, what) => expect(JSON.stringify(found) === JSON.stringify(wanted),
    `${what}: the page has ${JSON.stringify(found).slice(0, 170)}, the backend ${JSON.stringify(wanted).slice(0, 170)}`)
  const shot = (size, name) => page.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` })
  const get = async route => {
    const reply = await page.request.get(`${API}${route}`)
    expect(reply.ok(), `the backend answered ${reply.status()} for ${route}`)
    return reply.json()
  }
  // a refused request is logged by the browser as an error too, and so is the terminal's connection while
  // the MUD is closed; refused requests are listed apart
  const real = list => list.filter(text => !text.startsWith('Failed to load resource') && !/WebSocket connection to .* failed/.test(text))
  const ONLY = null // a pattern, for a second look at one part: only the checks whose line matches are run
  const check = async (size, line, run) => {
    if (ONLY && !ONLY.test(line)) return
    const before = errors.length
    try {
      await run()
      const fresh = real(errors.slice(before))
      results.push(`${size.name} | ${line} | ${fresh.length ? `console errors: ${fresh.join(' / ')}` : 'ok'}`)
    } catch (e) {
      results.push(`${size.name} | ${line} | FAILED: ${String(e.message || e).split('\n')[0].slice(0, 320)}`)
    }
  }

  // ---- What the backend holds, worked out here ----
  const library = await get('/api/library')
  const { layout } = await get('/api/institute/layout')
  const studies = (await get('/api/studies')).filter(s => !('error' in s))
  const ROOM = layout.rooms.find(r => r.opens === 'library')
  const STUDIES = layout.rooms.find(r => r.opens === 'studies')
  const hall = layout.rooms.find(r => r.id === layout.entrance)
  const pieces = library.pieces.filter(p => !('error' in p))
  const torn = library.pieces.filter(p => 'error' in p)
  const sheets = {}
  for (const piece of pieces) sheets[piece.id] = await get(`/api/library/${piece.id}`)
  const kindName = id => (library.kinds.find(k => k.id === id) || { name: id }).name
  const areas = library.fields.flatMap(f => f.areas.map(a => ({ ...a, field: f.name })))
  const areaName = id => (areas.find(a => a.id === id) || { name: id }).name
  // newest first, then by title; a date is a year, a year and month, or a day, so the text compares
  const newest = list => [...list].sort((a, b) => (a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? 1 : -1))
  const SECTIONS = [
    { id: 'everything', name: 'Everything', field: '', summary: '', pieces: newest(pieces) },
    { id: 'written-here', name: 'Written here', field: '', summary: '', pieces: newest(pieces.filter(p => p.written === 'here')) },
    ...areas.map(a => ({ id: a.id, name: a.name, field: a.field, summary: a.summary, pieces: newest(pieces.filter(p => p.areas.includes(a.id))) })),
  ]
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const dateText = date => {
    const [year, month, day] = String(date).split('-')
    if (!month) return year
    return day ? `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}` : `${MONTHS[Number(month) - 1]} ${year}`
  }
  const count = (n, noun = 'piece') => `${n} ${noun}${n === 1 ? '' : 's'}`
  const authorsLine = authors => (authors.length <= 3 ? authors.join(', ') : `${authors.slice(0, 3).join(', ')} and ${count(authors.length - 3, 'other')}`)
  const fitting = async words => newest((await get(`/api/library?q=${encodeURIComponent(words)}`)).pieces.filter(p => !('error' in p)))
  const fitsHeading = (n, words) => (n === 0 ? `No piece fits "${words}"` : `${count(n)} fit${n === 1 ? 's' : ''} "${words}"`)
  // a piece's line on a shelf of the page: its title, who and when, its shelf note, its areas
  const cardText = p => norm(`${p.title} ${authorsLine(p.authors)} · ${kindName(p.kind)} · ${dateText(p.date)}${p.written === 'here' ? ' · written here' : ''} ${p.note} ${p.areas.map(areaName).join(' · ')}`)
  // what the page says the library holds of a piece
  const heldOnPage = p => ((p.file || '').endsWith('.pdf') ? (p.source && p.source.length ? 'The library holds the paper and its source text.' : 'The library holds the paper.')
    : (p.file || '').endsWith('.md') ? 'The library holds the piece itself.'
      : p.links.length ? `The library holds a digest and ${p.links.length === 1 ? 'a link' : 'links'}: the piece itself is at its source.`
        : 'The library holds a digest of this piece, not its text.')
  const digestLines = p => sheets[p.id].digest_text.trim().split('\n').filter(line => line.trim())
  const plainLine = line => norm(line.replace(/^#+\s+/, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`/g, ''))

  // ---- What the MUD's library prints, from the same replies (its colour codes don't show) ----
  const USAGE = "Type sections <number or name> for a section's pieces, find <words> to search, read <words of a title> to read a piece."
  const mudLine = (n, p) => `${n}. ${p.title}  ${authorsLine(p.authors)} · ${p.kind} · ${String(p.date).slice(0, 4)}`
  const mapText = () => {
    const lines = [`The library: ${count(library.pieces.length)}, laid out by field and area.`]
    let field = ''
    SECTIONS.forEach((s, i) => {
      if (s.field !== field) { field = s.field; lines.push(field) }
      lines.push(`${i + 1}. ${s.name} (${s.pieces.length})`)
    })
    return [...lines, USAGE].join('\n')
  }
  const sectionText = s => [`${s.name}${s.field ? ` (${s.field})` : ''}: ${count(s.pieces.length)}`, ...(s.summary ? [s.summary] : []),
    ...s.pieces.map((p, i) => mudLine(i + 1, p)), 'Type read <number> to read one.'].join('\n')
  const heldInMud = p => (p.holds.file ? `The library holds the piece itself. It isn't printed here: read it on the library's page in your app${p.holds.text ? `, or as text from the route /api/library/${p.id}/text` : ''}.`
    : p.holds.text ? `The library holds the piece's text. It isn't printed here: the route /api/library/${p.id}/text serves it.`
      : p.written === 'elsewhere' ? 'The library holds this digest and the way to the piece: the piece itself is at its source.'
        : 'The library holds this digest of the piece, not its text.')
  // a card's end as `read` prints it: its digest (headings and bold without their marks, the rest as
  // written), its links, and where the piece itself is
  const printedLine = line => line.replace(/^#+\s+(.*)/, '$1').replace(/\*\*(.+?)\*\*/g, '$1')
  const cardEnd = p => [...digestLines(p).map(printedLine), ...(p.links.length ? ['At its source:', ...p.links.map(l => `${l.name}: ${l.url}`)] : []), heldInMud(p)].join('\n')
  const foundText = (words, list) => (list.length ? [`${count(list.length)} fit${list.length === 1 ? 's' : ''} "${words}". read <number> reads one.`,
    ...list.map((p, i) => mudLine(i + 1, p))].join('\n') : `No piece fits "${words}".`)
  const whichText = (words, list) => [`${count(list.length)} fit "${words}". Which one? read <number>`, ...list.map((p, i) => mudLine(i + 1, p))].join('\n')

  // ---- Reading the page ----
  const nav = () => page.getByRole('navigation', { name: "The library's sections" })
  const shelf = () => page.getByRole('region', { name: "The library's shelf" })
  const navLines = async () => (await nav().locator('li > button').allInnerTexts()).map(norm)
  const heading = async () => norm(await shelf().getByRole('heading', { level: 2 }).first().innerText())
  const cards = async () => (await shelf().locator('ul > li').allInnerTexts()).map(norm)
  const titles = async () => (await shelf().locator('ul > li > button').allInnerTexts()).map(norm)
  const article = p => shelf().getByRole('article', { name: p.title, exact: true })
  const part = (p, title) => article(p).getByRole('region', { name: title, exact: true })
  // where the library's page is: its room, and the three keys of its address
  const placed = (wanted, note, ms = 12000) => until(() => path() === `/rooms/${ROOM.id}` && ['section', 'piece', 'q'].every(k => (param(k) || '') === (wanted[k] || '')),
    () => `${note}: the address is ${where()}, not the library at ${JSON.stringify(wanted)}`, ms)
  const toLibrary = async (query = '') => {
    await page.goto(`${APP}/rooms/${ROOM.id}${query}`)
    await until(async () => (await navLines()).length === SECTIONS.length, () => `the library did not list its ${SECTIONS.length} sections`, 30000)
  }
  const opened = async p => {
    await seen(article(p), `the piece ${p.id} did not open`, 1, 20000)
    await until(async () => (await part(p, 'Digest').getByText('Loading the digest…').count()) === 0, `the digest of ${p.id} did not come`, 20000)
  }
  const jumpTo = async text => {
    const jump = page.getByRole('combobox', { name: 'Jump to a room' })
    await jump.waitFor({ timeout: 30000 })
    await until(async () => !(await jump.isDisabled()), 'the jump box stayed closed', 30000)
    await jump.fill(text)
    await jump.press('Enter')
  }
  // The dock's line: "MUD terminal <status> · <room>" and, last, "open" when it is folded or "fold" when it is open
  const dock = async () => norm(await page.getByText('MUD terminal').locator('..').innerText())
  const folded = async () => /open$/.test(await dock())
  const mudUp = async () => {
    await page.goto(`${APP}/rooms/${layout.entrance}`)
    await page.waitForTimeout(3000)
    return / connected/.test(await dock())
  }
  const rows = async () => (await page.locator('.xterm-rows').innerText()).split('\n').map(row => row.replace(/\u00a0/g, ' ').trimEnd())
  const terminal = async () => (await rows()).join('')
  const type = async line => {
    const box = page.getByPlaceholder('Enter command...')
    await box.fill(line)
    await box.press('Enter')
  }
  // The MUD takes a line once its welcome stands on the screen: the banner's closing rule with the prompt
  // under it. The app's terminal connects twice on a fresh page, so the welcome must stand for a second
  const welcomed = async () => {
    let stood = 0
    await until(async () => {
      const r = (await rows()).filter(Boolean)
      stood = r.length >= 2 && r[r.length - 1] === '>' && /^=+$/.test(r[r.length - 2]) ? stood + 1 : 0
      if (stood < 3) await page.waitForTimeout(450)
      return stood >= 3
    }, "the MUD's welcome did not come", 25000)
  }
  const inRoom = name => until(async () => (await dock()).includes(`· ${name} `), () => `the character is not in ${name}`, 12000)
  const shows = (fragment, note) => until(async () => squash(await terminal()).includes(squash(fragment)), note, 12000)
  // The terminal shows only its last rows, so what a line printed is read from its end: the last rows
  // above the prompt, however they wrap, must be the end of the text the backend's replies give
  const printed = async (line, text, note) => {
    const before = await terminal()
    const wanted = squash(text)
    const least = Math.min(5, text.split('\n').filter(l => l.trim()).length)
    let tail = ''
    await type(line)
    await until(async () => {
      if ((await terminal()) === before) return false
      const r = (await rows()).filter(row => row.trim())
      while (r.length && r[r.length - 1].trim() === '>') r.pop()
      tail = squash(r.slice(-least).join(''))
      return tail.length >= Math.min(40, wanted.length) && wanted.endsWith(tail)
    }, () => `${note}: the terminal ends "${tail.slice(-110)}", the backend's reply gives "${wanted.slice(-110)}"`, 15000)
  }

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })
    const up = await mudUp()
    const mud = up ? 'the MUD up, nobody logged in' : 'the MUD closed'
    const refusedBefore = refused.length

    // ---- The page ----
    await check(size, `the library (${mud}): chosen on the entrance hall's map and gone into; its sections and their counts equal the backend's, and its map shows what was written here and every field's areas`, async () => {
      expect(torn.length === 0, `the shelf has files that can't be read (${torn.map(p => p.id).join(', ')}): this walk's counts assume none`)
      await page.goto(`${APP}/rooms/${hall.id}`)
      const plan = page.getByRole('group', { name: 'Floor plan of the institute' })
      await plan.waitFor({ timeout: 30000 })
      await plan.getByRole('button', { name: ROOM.name, exact: true }).click()
      const picked = page.getByRole('complementary', { name: 'The room chosen' })
      await seen(picked.getByRole('button', { name: 'Go in' }), 'the room chosen has no way in')
      await picked.getByRole('button', { name: 'Go in' }).click()
      await until(() => path() === `/rooms/${ROOM.id}`, () => `Go in led to ${where()}`)
      await until(async () => (await navLines()).length === SECTIONS.length, () => `the library did not list its ${SECTIONS.length} sections`, 30000)
      expect(norm(await page.getByRole('heading', { level: 1 }).innerText()) === ROOM.name, 'the header does not name the room')
      same(await navLines(), SECTIONS.map(s => `${s.name} ${s.pieces.length}`), 'the sections and their counts')
      for (const field of library.fields) {
        same((await nav().getByRole('region', { name: field.name, exact: true }).locator('li > button').allInnerTexts()).map(norm),
          field.areas.map(a => `${a.name} ${SECTIONS.find(s => s.id === a.id).pieces.length}`), `the areas of ${field.name} on the left`)
        const tiles = shelf().getByRole('region', { name: field.name, exact: true })
        same((await tiles.locator('ul > li').allInnerTexts()).map(norm),
          field.areas.map(a => norm(`${a.name} ${count(SECTIONS.find(s => s.id === a.id).pieces.length)} ${a.summary}`)), `the map's areas of ${field.name}`)
        expect(norm(await tiles.innerText()).includes(norm(field.summary)), `the map does not say what ${field.name} is`)
      }
      same((await shelf().getByRole('region', { name: 'Written here', exact: true }).locator('ul > li').allInnerTexts()).map(norm),
        SECTIONS[1].pieces.map(cardText), 'what was written here, on the map')
      expect(up || !/ connected/.test(await dock()), 'the dock says the MUD is connected')
      await shot(size, up ? 'map' : 'map-mud-closed')
    })

    await check(size, `every section (${SECTIONS.length}), chosen on the left: its heading, what it says of itself and its pieces in the backend's order, newest first`, async () => {
      await toLibrary()
      for (const [i, s] of SECTIONS.entries()) {
        const line = nav().locator('li > button').nth(i)
        await line.click()
        await placed({ section: s.id }, `choosing ${s.name}`)
        await until(async () => (await heading()) === s.name, async () => `the heading is "${await heading()}", not "${s.name}"`)
        expect((await line.getAttribute('aria-current')) === 'true', `${s.name} is not marked as chosen on the left`)
        same(await cards(), s.pieces.map(cardText), `the pieces of ${s.name}`)
        // the field's name is drawn in capitals, so it is compared without its case
        const says = norm(await shelf().locator('header').innerText())
        expect(!s.field || (says.toLowerCase().includes(s.field.toLowerCase()) && says.includes(norm(s.summary))), `${s.name} does not name its field and say what it is: ${says.slice(0, 160)}`)
        if (s.id === 'circuits') await shot(size, 'section')
      }
    })

    await check(size, `every piece (${pieces.length}) opens: its card, its areas, its links, what the library holds of it, and its digest's headings, first line and last line equal the backend's`, async () => {
      const wrong = []
      for (const p of pieces) {
        try {
          await toLibrary(`?piece=${p.id}`)
          await opened(p)
          const head = article(p).locator('header')
          expect(norm(await head.locator('p').nth(0).innerText()) === norm(p.authors.join(', ')), 'its authors differ')
          same(norm(await head.locator('p').nth(1).innerText()), norm([kindName(p.kind), dateText(p.date), p.status, p.written === 'here' ? 'written here' : ''].join(' ')), 'its kind, date and standing')
          expect(norm(await article(p).innerText()).includes(norm(p.note)), 'its shelf note is missing')
          const notes = (await article(p).getByRole('note').allInnerTexts()).map(norm)
          same(notes, p.caution ? [norm(`Before reading: ${p.caution}`)] : [], 'what to know before reading')
          same((await part(p, 'On the map').getByRole('button').allInnerTexts()).map(norm), p.areas.map(areaName), 'its areas')
          const links = await part(p, 'At its source').getByRole('link').evaluateAll(as => as.map(a => ({ name: a.textContent.trim(), url: a.getAttribute('href'), tab: a.getAttribute('target') })))
          same(links, p.links.map(l => ({ name: l.name, url: l.url, tab: '_blank' })), 'its links')
          expect((await part(p, 'Written from the study').count()) === (p.study ? 1 : 0), 'the line of its study')
          const digest = part(p, 'Digest')
          const d = p.digest
          expect(norm(await digest.innerText()).includes(norm(`Written by ${d.by} on ${dateText(d.date)}, from ${d.basis}.`)), 'who wrote its digest, when and from what')
          const lines = digestLines(p)
          same((await digest.getByRole('heading', { level: 2 }).allInnerTexts()).map(norm), lines.filter(l => /^##\s/.test(l)).map(plainLine), "its digest's headings")
          expect(/^##\s/.test(lines[0]), "its digest's first line is not a heading")
          expect(norm(await digest.innerText()).endsWith(plainLine(lines[lines.length - 1])), `its digest does not end "${plainLine(lines[lines.length - 1]).slice(-60)}"`)
          expect(norm(await part(p, 'The piece').locator('p').first().innerText()) === heldOnPage(p), `it says: ${norm(await part(p, 'The piece').locator('p').first().innerText())}`)
          expect((await article(p).locator('iframe').count()) === (p.holds.file ? 1 : 0), 'a reader where the library holds no file, or none where it does')
        } catch (e) {
          wrong.push(`${p.id}: ${String(e.message || e).split('\n')[0]}`)
        }
      }
      expect(!wrong.length, wrong.join(' ; '))
      const elsewhere = SECTIONS[0].pieces.find(p => p.written === 'elsewhere' && p.links.length > 1)
      await toLibrary(`?piece=${elsewhere.id}`)
      await opened(elsewhere)
      await shot(size, 'piece-elsewhere')
    })

    for (const p of pieces.filter(q => q.holds.file)) {
      await check(size, `a paper held here (${p.id}): the button goes down to its reader, which stays inside the shelf; the reader's address and the link beside it answer with the PDF, shown in the page and named after the piece`, async () => {
        await toLibrary(`?piece=${p.id}`)
        await opened(p)
        const frame = article(p).locator('iframe')
        expect((await frame.getAttribute('title')) === `${p.title} (PDF)`, 'the reader is not named after the paper')
        const link = part(p, 'The piece').getByRole('link', { name: 'Open the paper in a tab of its own' })
        const file = new URL(await link.getAttribute('href'), page.url()).href
        expect(new URL(file).pathname === `/api/library/${p.id}/file`, `the link leads to ${file}`)
        expect(new URL(await frame.getAttribute('src'), page.url()).href === `${file}#view=FitH&navpanes=0`, `the reader's address is ${await frame.getAttribute('src')}`)
        expect(norm(await part(p, 'The piece').innerText()).includes(`(${p.file})`), "the paper's file is not named")
        const reply = await page.request.get(file)
        const body = await reply.body()
        expect(reply.status() === 200 && /^application\/pdf/.test(reply.headers()['content-type'] || ''), `the file answered ${reply.status()} ${reply.headers()['content-type']}`)
        expect(reply.headers()['content-disposition'] === `inline; filename="${p.id}.pdf"`, `the file is sent as: ${reply.headers()['content-disposition']}`)
        expect(body.subarray(0, 5).toString('latin1') === '%PDF-', 'what the route sent does not begin as a PDF')
        papers[p.id] = { file: p.file, bytes: body.length }
        await article(p).getByRole('button', { name: 'Read the paper, below its digest' }).click()
        await page.waitForTimeout(600)
        const [box, room] = [await frame.boundingBox(), await shelf().boundingBox()]
        expect(box.y >= room.y - 1 && box.y + box.height <= room.y + room.height + 1, `the reader (${Math.round(box.y)} to ${Math.round(box.y + box.height)}) is not inside the shelf (${Math.round(room.y)} to ${Math.round(room.y + room.height)})`)
        expect(box.height >= 320 && box.width <= room.width, `the reader is ${Math.round(box.width)} by ${Math.round(box.height)} in a shelf ${Math.round(room.width)} by ${Math.round(room.height)}`)
        await until(() => page.frames().some(f => f.url().startsWith(file)), 'the reader holds no document', 15000)
        // the September preprint's first page prints its author's address: no picture of its reader is kept
        if (!p.study) { await page.waitForTimeout(3000); await shot(size, 'paper-reader') }
      })
    }

    await check(size, 'a piece and its study lead to each other; a study with no piece has no line of the library', async () => {
      const p = pieces.find(q => q.study)
      const study = studies.find(s => s.id === p.study)
      expect(p && study, 'no piece on the shelf names a study the backend holds')
      await toLibrary(`?piece=${p.id}`)
      await opened(p)
      await part(p, 'Written from the study').getByRole('link', { name: study.id, exact: true }).click()
      await until(() => path() === `/rooms/${STUDIES.id}` && param('study') === study.id, () => `the study's link led to ${where()}`)
      await seen(page.getByRole('article', { name: study.title, exact: true }), 'the studies room did not open the study', 1, 20000)
      const line = page.getByRole('region', { name: 'In the library', exact: true })
      await seen(line, "the study's panel has no line of the library", 1, 20000)
      same((await line.locator('li').allInnerTexts()).map(norm), pieces.filter(q => q.study === study.id).map(q => `${q.title} · ${kindName(q.kind)} · ${dateText(q.date)}`), "the study's pieces")
      await line.scrollIntoViewIfNeeded()
      await shot(size, 'study-line')
      await line.getByRole('link', { name: p.title, exact: true }).click()
      await placed({ piece: p.id }, "the study's line of the library")
      await opened(p)
      const bare = studies.find(s => !pieces.some(q => q.study === s.id))
      await page.goto(`${APP}/rooms/${STUDIES.id}?study=${bare.id}`)
      await seen(page.getByRole('article', { name: bare.title, exact: true }), 'the studies room did not open the second study', 1, 20000)
      await page.waitForTimeout(1500)
      expect((await page.getByRole('region', { name: 'In the library', exact: true }).count()) === 0, `${bare.id} names no piece and has a line of the library`)
    })

    await check(size, "a study's note is still read in the studies room, drawn as the library's digests are", async () => {
      const study = studies.find(s => s.findings.some(f => f.endsWith('.md')))
      const note = study.findings.find(f => f.endsWith('.md'))
      const text = (await get(`/api/studies/${study.id}/notes?path=${encodeURIComponent(note)}`)).text
      const title = plainLine(text.split('\n').find(l => /^#\s/.test(l)) || '')
      expect(title, `the note ${note} has no heading to look for`)
      await page.goto(`${APP}/rooms/${STUDIES.id}?study=${study.id}`)
      const sheet = page.getByRole('article', { name: study.title, exact: true })
      await seen(sheet, 'the studies room did not open the study', 1, 20000)
      await sheet.getByRole('region', { name: 'Findings', exact: true }).getByRole('button', { name: 'Read' }).first().click()
      await until(() => param('note') === note, () => `reading a note left the address at ${where()}`)
      const read = page.getByRole('article', { name: `The note ${note}` })
      await seen(read.getByRole('heading', { name: title, exact: true }), `the note does not show its heading "${title}"`, 1, 20000)
      expect((await read.locator('p').count()) > 1 && squash(await read.innerText()).length > squash(text).length / 2, 'the note is not drawn whole')
      await page.getByRole('button', { name: 'Back to the study' }).click()
      await until(() => param('note') === null, 'going back kept the note in the address')
    })

    await check(size, 'the jump box: library opens the map, library with words of one title its piece, with words two pieces fit what fits, with words nothing fits says so', async () => {
      const [one, two] = ['zoom', 'monosemanticity']
      const [fitsOne, fitsTwo] = [await fitting(one), await fitting(two)]
      expect(fitsOne.length === 1 && fitsTwo.length > 1, `the backend's search fits ${fitsOne.length} pieces for "${one}" and ${fitsTwo.length} for "${two}"`)
      await page.goto(`${APP}/rooms/${hall.id}`)
      await jumpTo(ROOM.name.toLowerCase())
      await placed({}, 'the jump box with the room alone')
      await seen(shelf().getByRole('region', { name: 'Written here', exact: true }), 'the map did not show')
      await jumpTo(`library ${one}`)
      await placed({ piece: fitsOne[0].id }, `library ${one}`)
      await opened(fitsOne[0])
      expect((await article(fitsOne[0]).getByRole('button', { name: "Back to the library's map" }).count()) === 1, 'the piece has no way back to the map')
      await jumpTo(`library ${two}`)
      await placed({ q: two }, `library ${two}`)
      await until(async () => (await heading()) === fitsHeading(fitsTwo.length, two), async () => `the heading is "${await heading()}"`)
      same(await titles(), fitsTwo.map(p => norm(p.title)), `what fits "${two}"`)
      await jumpTo('library basket weaving')
      await placed({ q: 'basket weaving' }, 'library basket weaving')
      await until(async () => (await heading()) === fitsHeading(0, 'basket weaving'), async () => `the heading is "${await heading()}"`)
    })

    await check(size, "the search box narrows the shelf to what the backend's own search fits, in the page's order; emptied, it shows the map again", async () => {
      await toLibrary()
      const box = nav().getByPlaceholder('Search titles, authors, notes')
      for (const words of ['superposition', 'olah', '2022', 'circuits', 'paper', 'mono', 'sparse auto', 'in-context', 'basket weaving']) {
        const wanted = await fitting(words)
        await box.fill(words)
        await placed({ q: words }, `searching "${words}"`)
        await until(async () => (await heading()) === fitsHeading(wanted.length, words), async () => `for "${words}" the heading is "${await heading()}", the backend fits ${wanted.length}`)
        same(await titles(), wanted.map(p => norm(p.title)), `what fits "${words}"`)
        if (words === 'superposition') await shot(size, 'search')
      }
      await box.fill('')
      await placed({}, 'emptying the search')
      await seen(shelf().getByRole('region', { name: 'Written here', exact: true }), 'the map did not come back')
    })

    await check(size, "a piece's ways back: to its section, to what a search fits, to the map; an area on its card opens that area", async () => {
      const s = SECTIONS.find(x => x.id === 'circuits') || SECTIONS[2]
      const p = s.pieces[s.pieces.length - 1]
      await toLibrary(`?section=${s.id}`)
      await shelf().locator('ul > li > button', { hasText: p.title }).click()
      await placed({ section: s.id, piece: p.id }, 'opening a piece from its section')
      await opened(p)
      await article(p).getByRole('button', { name: `Back to ${s.name}`, exact: true }).click()
      await placed({ section: s.id }, 'going back to the section')
      await until(async () => (await heading()) === s.name, async () => `back in the section the heading is "${await heading()}"`)
      same(await titles(), s.pieces.map(x => norm(x.title)), 'the section, come back to')
      const words = 'superposition'
      await toLibrary(`?q=${words}`)
      const first = (await fitting(words))[0]
      await shelf().locator('ul > li > button', { hasText: first.title }).click()
      await placed({ q: words, piece: first.id }, 'opening a piece from a search')
      await opened(first)
      await article(first).getByRole('button', { name: `Back to what fits "${words}"`, exact: true }).click()
      await placed({ q: words }, 'going back to the search')
      await until(async () => (await heading()) === fitsHeading((await fitting(words)).length, words), async () => `back in the search the heading is "${await heading()}"`)
      await toLibrary(`?piece=${p.id}`)
      await opened(p)
      const other = p.areas[p.areas.length - 1]
      await part(p, 'On the map').getByRole('button', { name: areaName(other), exact: true }).click()
      await placed({ section: other }, "pressing an area on a piece's card")
      await until(async () => (await heading()) === areaName(other), async () => `the heading is "${await heading()}"`)
      await toLibrary(`?piece=${p.id}`)
      await opened(p)
      await article(p).getByRole('button', { name: "Back to the library's map", exact: true }).click()
      await placed({}, 'going back to the map')
    })

    await check(size, 'what the address names and the shelf does not hold is answered in words', async () => {
      await toLibrary('?section=no_such_section')
      await seen(shelf().getByText('The library has no section called "no_such_section".'), 'an unknown section got no answer')
      await shelf().getByRole('button', { name: "The library's map" }).click()
      await placed({}, "the way back to the library's map")
      await toLibrary('?piece=no-such-piece')
      await placed({ q: 'no-such-piece' }, 'a piece the shelf does not hold')
      await until(async () => (await heading()) === fitsHeading(0, 'no-such-piece'), async () => `the heading is "${await heading()}"`)
    })

    // ---- As a guest in the MUD ----
    if (up) {
      await check(size, 'guest: a visitor connects in the entrance hall and walks into the library; the app follows with the terminal open, and look says how to begin', async () => {
        await page.goto(`${APP}/rooms/${hall.id}`)
        await until(async () => / connected/.test(await dock()), 'the terminal did not connect', 20000)
        if (await folded()) await page.getByText('MUD terminal').click()
        await welcomed()
        await type('connect guest')
        // let in is read from the dock's line, which names the room once a character stands in it: the
        // hall's look is longer than the folded terminal shows, so the MUD's own line scrolls out of it
        await until(async () => (await dock()).includes(`· ${hall.name} `), 'the visitor was not let in: the dock does not name the entrance hall', 12000)
        await type(ROOM.name.toLowerCase())
        await inRoom(ROOM.name)
        await placed({}, 'walking into the library')
        expect(!(await folded()), 'walked into through the terminal, the library folded it')
        await until(async () => (await navLines()).length === SECTIONS.length, 'the library did not list its sections', 30000)
        await type('look')
        await shows(ROOM.description, "look does not print the room's description as the layout has it")
        await shows('Type sections to see the shelf by field and area, find <words> to search it.', "look does not print the room's line on how to begin")
      })

      await check(size, "guest: sections prints the map as the backend counts it, and brings the page back to its map", async () => {
        await nav().locator('li > button').nth(0).click()
        await placed({ section: SECTIONS[0].id }, 'choosing a section on the page first')
        await printed('sections', mapText(), 'the map')
        await placed({}, 'after sections')
        await seen(shelf().getByRole('region', { name: 'Written here', exact: true }), 'the page did not show its map')
        await shot(size, 'guest-sections')
      })

      await check(size, 'guest: a section by its number prints its pieces and the page shows it; read with a number prints that piece and the page opens it within the section', async () => {
        const at0 = Math.max(SECTIONS.findIndex(s => s.id === 'circuits'), 2)
        const s = SECTIONS[at0]
        await printed(`sections ${at0 + 1}`, sectionText(s), `section ${at0 + 1}`)
        await placed({ section: s.id }, `after sections ${at0 + 1}`)
        await until(async () => (await heading()) === s.name, async () => `the page's heading is "${await heading()}"`)
        same(await titles(), s.pieces.map(p => norm(p.title)), "the page's section")
        await shot(size, 'guest-section')
        const p = s.pieces[s.pieces.length - 1]
        await printed(`read ${s.pieces.length}`, cardEnd(p), `read ${s.pieces.length}`)
        await placed({ section: s.id, piece: p.id }, `after read ${s.pieces.length}`)
        await opened(p)
        expect((await article(p).getByRole('button', { name: `Back to ${s.name}`, exact: true }).count()) === 1, "the page's way back does not lead to the section")
        await shot(size, 'guest-read')
      })

      await check(size, "guest: find prints what the backend's search fits and the page shows the same search; read with words opens the one piece they fit; words two pieces fit ask which, and a number then reads one", async () => {
        const words = 'superposition'
        const found = await fitting(words)
        await printed(`find ${words}`, foundText(words, found), `find ${words}`)
        await placed({ q: words }, `after find ${words}`)
        await until(async () => (await heading()) === fitsHeading(found.length, words), async () => `the page's heading is "${await heading()}"`)
        same(await titles(), found.map(p => norm(p.title)), "the page's search")
        await shot(size, 'guest-find')
        const one = (await fitting('zoom'))[0]
        await printed('read zoom', cardEnd(one), 'read zoom')
        await placed({ piece: one.id }, 'after read zoom')
        await opened(one)
        const two = await fitting('monosemanticity')
        expect(two.length > 1, `the backend's search fits ${two.length} pieces for "monosemanticity"`)
        await printed('read monosemanticity', whichText('monosemanticity', two), 'read monosemanticity')
        await placed({ q: 'monosemanticity' }, 'after read monosemanticity')
        await printed(`read ${two.length}`, cardEnd(two[two.length - 1]), `read ${two.length} of the pieces asked about`)
        await placed({ q: 'monosemanticity', piece: two[two.length - 1].id }, `after read ${two.length}`)
        await opened(two[two.length - 1])
      })

      await check(size, 'guest: a section by its name; a paper held here is not printed, and the page opens it; a name and words that fit nothing are said plainly, and only the search moves the page', async () => {
        const here = SECTIONS[1]
        await printed(`section ${here.name.toLowerCase()}`, sectionText(here), `section ${here.name.toLowerCase()}`)
        await placed({ section: here.id }, 'after the section by name')
        const paper = pieces.find(p => p.holds.file && p.study) || pieces.find(p => p.holds.file)
        const word = paper.id.split('-')[0]
        expect((await fitting(word)).length === 1, `the backend's search fits ${(await fitting(word)).length} pieces for "${word}"`)
        await printed(`read ${word}`, cardEnd(paper), `read ${word}`)
        await placed({ piece: paper.id }, 'after reading a paper by a word')
        await opened(paper)
        await printed('sections basket', 'The library has no section "basket": sections shows them.', 'sections basket')
        await page.waitForTimeout(800)
        await placed({ piece: paper.id }, 'after a section the library does not have')
        await printed('read basket weaving', 'No piece fits "basket weaving": sections shows the shelf.', 'read basket weaving')
        await page.waitForTimeout(800)
        await placed({ piece: paper.id }, 'after reading words that fit nothing')
        await printed('find basket weaving', foundText('basket weaving', []), 'find basket weaving')
        await placed({ q: 'basket weaving' }, 'after finding words that fit nothing')
        await until(async () => (await heading()) === fitsHeading(0, 'basket weaving'), async () => `the page's heading is "${await heading()}"`)
      })

      await check(size, 'guest: walking out to the entrance hall, the app follows and the terminal stays open', async () => {
        await type(hall.name.toLowerCase())
        await inRoom(hall.name)
        await until(() => path() === `/rooms/${hall.id}`, () => `after walking out the app is at ${where()}`)
        expect(!(await folded()), 'leaving the library folded the terminal')
      })
    }

    await check(size, `nothing the page asked for was refused (${mud})`, async () => {
      const fresh = [...new Set(refused.slice(refusedBefore))]
      expect(!fresh.length, `refused: ${fresh.join(', ')}`)
    })
  }

  return { results, papers, refused: [...new Set(refused)].sort(), errors: real([...new Set(errors)]).slice(0, 12) }
}
