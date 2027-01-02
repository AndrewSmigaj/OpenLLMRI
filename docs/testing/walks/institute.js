// The walk of the whole app (the new app's step 12, docs/plans/new-app-step-12.md): what no room's
// own walk checks, because it crosses rooms or belongs to a room without a walk. In a real browser
// against the real backend, at desktop and laptop sizes, with a picture of every room into
// screens/new-app/institute/walk/. Run it with the Playwright tool's "run code" call (filename: this
// file) while the backend (no model needed) and the app are up; with the MUD up for the whole of it,
// and once more with the MUD's containers stopped for the pages' lines with the MUD closed.
//
// What a page must show is worked out here from the backend's own replies (the layout, the roster,
// the studies, the jobs, a lab's preset), never typed in. Its parts:
// - every room's page opened from its address: its name, the bar along the top on one line with
//   nothing cut, the pickers only where a page reads a lens, the jobs button and its list, the
//   MUD's light, no role while nobody is logged in, no error, nothing refused, nothing wider than
//   the window; and one connection to the MUD left open by a fresh page;
// - the chosen capture and lens carried from the observatory through the library and the hall to
//   the lens workshop, and the view's state back;
// - a `show` command arriving in each kind of room that has no walk line for it;
// - the entrance hall, the studies room and the cold storage room against the backend's replies,
//   and the hall's two exports;
// - a refused request in the hall, a department, the studies room and the cold storage room: the
//   rest of the page stands;
// - with the MUD up: a guest's tour of every room on one connection, the first rooms walked into in
//   the MUD (the page follows), the others chosen in the app with the terminal folded (the
//   character follows); then the guest in the observatory and the lens workshop, where whatever
//   starts a job is off and the page sends nothing that writes.
// The walk only reads: it presses nothing that starts a job, saves or asks the analysts; its two
// exports write to the browser's own folder. Its `show` commands reach every open app, so close
// other windows of the app first. It returns one line per check (ok, or what went wrong), notes for
// the record, the console's warnings by room, and every request the backend refused.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/institute/walk'
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const VIEW = { session: 'session_1434a9be', lens: 'tank-k5-n15', sel: 'L5C1' } // the view carried between rooms
  const LISTED = 6 // the names the hall's box lists before it says how many more
  const TYPED = 13 // the tour's first rooms are walked into in the MUD; the others are chosen in the app
  // what a visitor must find off, by the start of its name: each is looked for on the page first
  const MUST_BE_OFF = {
    observatory: ['Write report', 'Work out again'],
    workshop: ['New lens', 'Validate again', 'Rebuild with', 'Open in the observatory', 'Test them on'],
  }
  const STARTS_OR_WRITES = /^(write|work out|validate|rebuild|build|tune|ask|save|test them|new lens|cancel|search the|make)\b/i
  const results = []
  const notes = []
  const errors = []
  const warnings = {}
  // what every page of the development server says: two libraries' notices, and the terminal's first socket closed as it opens
  const EVERY_PAGE = /jStat|npmjs\.com\/package\/jstat|geo3D exists|WebSocket is closed before the connection is established/
  const refused = []
  const writes = []
  const sockets = []
  let place = ''
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
    const said = m.text().replace(/\s+/g, ' ').slice(0, 160)
    if (m.type() === 'warning' && !EVERY_PAGE.test(said)) (warnings[said] ??= new Set()).add(place)
  })
  page.on('response', r => { if (r.status() >= 400) refused.push(`${r.status()} ${new URL(r.url()).pathname}`) })
  page.on('request', r => { if (r.method() !== 'GET' && r.url().startsWith(API)) writes.push(`${r.method()} ${new URL(r.url()).pathname}`) })
  // the MUD's sockets: every one that is not the development server's own
  page.on('websocket', ws => {
    if (ws.url().startsWith('ws://localhost:5173')) return
    const socket = { open: true }
    sockets.push(socket)
    ws.on('close', () => { socket.open = false })
  })

  const expect = (condition, note) => { if (!condition) throw new Error(note) }
  const until = async (test, note, ms = 10000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? await note() : note)
      await page.waitForTimeout(150)
    }
  }
  const norm = text => String(text).replace(/\s+/g, ' ').trim()
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const get = async route => {
    const reply = await page.request.get(`${API}${route}`)
    expect(reply.ok(), `the backend answered ${reply.status()} for ${route}`)
    return reply.json()
  }
  const pathname = () => new URL(page.url()).pathname
  const param = key => new URL(page.url()).searchParams.get(key)
  // a refused request is logged by the browser as an error too, and so is the terminal's connection
  // while the MUD is closed; refused requests are listed apart
  const real = list => list.filter(text => !text.startsWith('Failed to load resource') && !/WebSocket connection to .* failed/.test(text))
  const ONLY = null // a pattern, for a second look at one part: only the checks whose line matches are run
  const check = async (size, line, run, { quiet = false } = {}) => {
    if (ONLY && !ONLY.test(line)) return
    const before = errors.length
    try {
      await run()
      const fresh = quiet ? [] : real(errors.slice(before))
      results.push(`${size.name} | ${line} | ${fresh.length ? `console errors: ${fresh.join(' / ')}` : 'ok'}`)
    } catch (e) {
      results.push(`${size.name} | ${line} | FAILED: ${String(e.message || e).split('\n')[0].slice(0, 360)}`)
    }
  }
  const show = view => page.request.post(`${API}/api/commands`, { data: { verb: 'show', by: 'the-walk', view } })
  const shot = (size, name) => page.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` })

  // ---- What the backend holds, worked out here ----
  const { layout } = await get('/api/institute/layout')
  const report = await get('/api/institute/roster')
  const studies = (await get('/api/studies')).filter(s => s.title)
  const byId = Object.fromEntries(layout.rooms.map(r => [r.id, r]))
  const hall = byId[layout.entrance]
  const hasPage = room => room.opens !== null && !room.corridor
  const readsLens = room => ['observatory', 'workshop', 'lab'].includes(room.opens)
  const roomOf = opens => layout.rooms.find(r => r.opens === opens)
  const observatory = roomOf('observatory')
  const workshop = roomOf('workshop')
  const beside = id => layout.doors.filter(d => d.includes(id)).map(d => (d[0] === id ? d[1] : d[0]))
  const way = (from, to) => {
    const came = { [from]: null }
    const queue = [from]
    while (queue.length && !(to in came)) {
      const at = queue.shift()
      for (const next of beside(at)) if (!(next in came)) { came[next] = at; queue.push(next) }
    }
    expect(to in came, `the layout has no way from ${from} to ${to}`)
    const steps = []
    for (let at = to; at !== from; at = came[at]) steps.unshift(at)
    return steps
  }
  // everyone who stands somewhere, in the roster's order: the greeter, each department's scientists, the guests
  const roster = report.roster
  const everyone = [
    ...(roster.greeter ? [{ id: roster.greeter.id, kind: 'greeter', name: roster.greeter.name ?? 'The greeter', label: 'the greeter' }] : []),
    ...roster.departments.flatMap(d => d.scientists.map(s => ({ id: s.id, kind: 'scientist', department: d.department, name: s.name ?? s.label, label: s.label }))),
    ...roster.guests.map(g => ({ id: g.id, kind: 'guest', name: g.name ?? g.label, label: g.label })),
  ].filter(p => p.id in report.where)
  const peopleIn = id => everyone.filter(p => report.where[p.id] === id)
  const personLine = p => (p.kind === 'greeter' ? p.name : `${p.name} (${p.label})`)
  const jobsLine = async () => {
    const jobs = await get('/api/jobs')
    const running = jobs.filter(j => j.state === 'running').length
    const queued = jobs.filter(j => j.state === 'queued').length
    return { active: running + queued, text: running + queued ? `Jobs (${running} running${queued ? `, ${queued} queued` : ''})` : 'Jobs (none)' }
  }
  const address = room => `${APP}/rooms/${room.id}${room.opens === 'observatory' ? `?session=${VIEW.session}&lens=${VIEW.lens}&sel=${VIEW.sel}`
    : room.opens === 'workshop' ? `?session=${VIEW.session}&lens=${VIEW.lens}` : ''}`

  // ---- The page ----
  // The bar along the top, measured as drawn
  const bar = name => page.evaluate(roomName => {
    const brand = [...document.querySelectorAll('span')].find(s => s.textContent === 'OpenLLMRI')
    const el = brand && brand.parentElement
    if (!el) return null
    const kids = [...el.children].filter(c => c.getBoundingClientRect().width > 0)
    const middles = kids.map(c => { const r = c.getBoundingClientRect(); return Math.round(r.top + r.height / 2) })
    const cut = [...el.querySelectorAll('*')]
      .filter(n => !['SELECT', 'OPTION', 'INPUT'].includes(n.tagName) && n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== 'visible')
      .map(n => n.textContent.replace(/\s+/g, ' ').trim().slice(0, 44))
    const titled = [...el.querySelectorAll('span[title]')]
    const named = titled.find(s => s.title.startsWith(`${roomName}: `))
    const light = titled.find(s => s.title.startsWith('MUD: '))
    const jobs = [...el.querySelectorAll('button')].find(b => b.textContent.trim().startsWith('Jobs'))
    return {
      height: Math.round(el.getBoundingClientRect().height), spread: Math.max(...middles) - Math.min(...middles),
      over: el.scrollWidth - el.clientWidth, cut, right: Math.round(kids[kids.length - 1].getBoundingClientRect().right),
      name: named ? named.textContent.trim() : null, light: light ? light.title.slice(5) : '',
      role: [...el.querySelectorAll('span')].map(s => s.textContent).find(t => t === 'Visitor' || t === 'Researcher') || '',
      jobs: jobs ? jobs.textContent.replace(/\s+/g, ' ').trim() : '', pickers: el.querySelectorAll('select').length,
      wider: document.documentElement.scrollWidth - window.innerWidth, window: window.innerWidth,
    }
  }, name)
  const oneLine = (b, size) => {
    expect(b, 'the bar along the top was not found')
    expect(b.spread <= 6 && b.height <= 48, `the bar is not on one line (${b.height} px tall, its parts ${b.spread} px apart in height)`)
    expect(b.over <= 1 && b.right <= b.window, `the bar is wider than the window by ${Math.max(b.over, b.right - b.window)} px at ${size.width}`)
    expect(!b.cut.length, `cut in the bar: ${b.cut.map(text => `"${text}"`).join(', ')}`)
    expect(b.wider <= 0, `the page is ${b.wider} px wider than the window`)
  }
  // Every control of the room (not the bar's, not the terminal's): its name, whether it is off, and the reason it gives
  const controls = () => page.evaluate(() => {
    const brand = [...document.querySelectorAll('span')].find(s => s.textContent === 'OpenLLMRI')
    const top = brand.parentElement
    const name = el => (el.getAttribute('aria-label') || el.innerText || (el.closest('label') ? el.closest('label').innerText : '')
      || el.getAttribute('title') || el.getAttribute('placeholder') || el.getAttribute('role') || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 48)
    const seen = {}
    return [...document.querySelectorAll('button, select, input, [role=switch], [role=slider]')]
      .filter(el => !el.closest('.xterm') && el.getAttribute('placeholder') !== 'Enter command...' && !(el.textContent || '').includes('MUD terminal'))
      .map(el => {
        const named = name(el)
        seen[named] = (seen[named] || 0) + 1
        return { key: seen[named] > 1 ? `${named} #${seen[named]}` : named, bar: top.contains(el),
                 off: !!el.disabled || el.getAttribute('aria-disabled') === 'true' || el.hasAttribute('data-disabled'), why: el.title || '' }
      })
  })
  const steady = async () => {
    let last = -1
    let now = (await controls()).length
    for (let i = 0; i < 20 && now !== last; i += 1) { last = now; await page.waitForTimeout(700); now = (await controls()).length }
    return controls()
  }
  const loaded = () => until(async () => (await page.getByText(/^Loading\b/).count()) === 0, 'the page still says it is loading', 25000)
  // The controls a visitor's check judges are on the page. Some come late: the report's button waits for
  // the lens's card list, which is asked after its lens list, so a count that holds still does not say so
  const late = async kind => {
    const keys = (await controls()).map(c => c.key)
    return MUST_BE_OFF[kind].filter(start => !keys.some(k => k.startsWith(start)))
  }
  const judged = kind => until(async () => !(await late(kind)).length, async () => `not on the page: ${(await late(kind)).join(', ')}`, 25000)
  // A room's page is there: its name as the page's heading, or the line of a room with no page
  const opened = async room => {
    if (hasPage(room)) await page.getByRole('heading', { level: 1, name: room.name, exact: true }).waitFor({ timeout: 25000 })
    else await page.getByText(`The ${room.name.toLowerCase()} is ${room.corridor ? 'a way through' : 'a place'} in the MUD, with no page in the app.`, { exact: true }).waitFor({ timeout: 25000 })
    await loaded()
  }
  // A room's doors as its page lists them (ROOM-48): under the room's line, or on the page of a room
  // without a screen; a room whose panels take the whole page has them in the menu its name opens in the bar
  const doorLists = () => page.getByRole('list', { name: 'Doors', exact: true })
  const doorList = async room => {
    if (readsLens(room) && !(await doorLists().count())) await page.getByRole('button', { name: `${room.name}: its doors`, exact: true }).click()
    await doorLists().first().waitFor({ timeout: 8000 })
    return doorLists().first()
  }
  const takeDoor = async (room, door) => {
    await (await doorList(room)).getByRole('link', { name: door.name, exact: true }).click()
    await until(() => pathname() === `/rooms/${door.id}`, () => `the door from ${room.name} to ${door.name} led to ${pathname()}`, 10000)
    await opened(door)
  }
  const capturePicker = () => page.locator('label', { hasText: /^Capture/ }).first().locator('select')
  const lensPicker = () => page.locator('label', { hasText: /^Lens/ }).first().locator('select')
  const reads = async (session, lens) => {
    await until(async () => (await capturePicker().count()) > 0 && (await capturePicker().inputValue()) === session
      && (await lensPicker().inputValue()) === `lens:${lens}`, async () => `the pickers show "${await capturePicker().inputValue().catch(() => '')}" and "${await lensPicker().inputValue().catch(() => '')}", not ${session} and ${lens}`, 25000)
  }
  const jumpTo = async text => {
    const jump = page.getByRole('combobox', { name: 'Jump to a room' })
    await jump.waitFor({ timeout: 30000 })
    await until(async () => !(await jump.isDisabled()), 'the jump box stayed closed', 30000)
    await jump.fill(text)
    await jump.press('Enter')
  }
  const saved = async press => {
    const coming = page.waitForEvent('download', { timeout: 8000 })
    await press()
    const download = await coming
    const chunks = []
    for await (const chunk of await download.createReadStream()) chunks.push(chunk)
    return { name: download.suggestedFilename(), text: Buffer.concat(chunks).toString('utf8') }
  }

  // ---- The terminal ----
  // The dock's line: "MUD terminal <status> · <room>" and, last, "open" when it is folded or "fold" when it is open
  const dock = async () => norm(await page.getByText('MUD terminal').locator('..').innerText())
  const folded = async () => /open$/.test(await dock())
  const unfold = async () => { if (await folded()) { await page.getByText('MUD terminal').click(); await until(async () => !(await folded()), 'the terminal did not open') } }
  const fold = async () => { if (!(await folded())) { await page.getByText('MUD terminal').click(); await until(folded, 'the terminal did not fold') } }
  const rows = async () => (await page.locator('.xterm-rows').innerText()).split('\n').map(row => row.replace(/\u00a0/g, ' ').trimEnd())
  const type = async line => {
    await unfold()
    const box = page.getByPlaceholder('Enter command...')
    await box.fill(line)
    await box.press('Enter')
  }
  const tall = async least => {
    await unfold()
    const edge = await page.locator('[role=separator][aria-orientation=horizontal]').first().boundingBox()
    expect(edge, 'the edge above the terminal was not found')
    const x = edge.x + edge.width / 2
    await page.mouse.move(x, edge.y + edge.height / 2)
    await page.mouse.down()
    await page.mouse.move(x, 400, { steps: 8 })
    await page.mouse.move(x, 250, { steps: 8 })
    await page.mouse.up()
    await until(async () => (await rows()).length >= least, async () => `the terminal shows ${(await rows()).length} rows, fewer than ${least}`, 8000)
  }
  const welcomed = async () => {
    let stood = 0
    await until(async () => {
      const r = (await rows()).filter(Boolean)
      stood = r.length >= 2 && r[r.length - 1] === '>' && /^=+$/.test(r[r.length - 2]) ? stood + 1 : 0
      if (stood < 3) await page.waitForTimeout(450)
      return stood >= 3
    }, "the MUD's welcome did not come", 25000)
  }
  const standing = async () => ((/· (.*?)(?: (?:fold|open))?$/.exec(await dock()) || [])[1] || '')
  const inRoom = name => until(async () => (await standing()) === name, async () => `the character is in "${await standing()}", not in ${name}`, 12000)
  const mudUp = async () => {
    await page.goto(`${APP}/rooms/${hall.id}`)
    await page.waitForTimeout(3000)
    return / connected/.test(await dock())
  }

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })
    const up = await mudUp()
    const mud = up ? 'the MUD up, nobody logged in' : 'the MUD closed'
    const fresh = {} // the rooms' controls with nobody logged in, for what a visitor finds off

    // ---- Every room's page, from its address ----
    for (const room of layout.rooms) {
      await check(size, `${room.name}: its page from its address (${mud}): its name, the bar on one line with nothing cut, the pickers ${readsLens(room) ? 'there' : 'away'}, the jobs button, the MUD's light, no role, its doors as links, nothing refused`, async () => {
        const refusedBefore = refused.length
        place = room.name
        await page.goto(address(room))
        await opened(room)
        if (room.opens === 'observatory' || room.opens === 'workshop') await reads(VIEW.session, VIEW.lens)
        if (room.opens === 'lab') {
          const preset = await get(`/api/institute/labs/${room.id}`)
          await reads(preset.session_id, preset.lens)
        }
        if (room.opens === 'observatory' || room.opens === 'lab') {
          await until(async () => (await page.locator('canvas').count()) >= 2, 'its charts are not drawn', 25000)
        }
        await page.waitForTimeout(600)
        if (room.opens === 'observatory' || room.opens === 'workshop') {
          await judged(room.opens)
          fresh[room.opens] = await steady()
        }
        const b = await bar(room.name)
        await shot(size, `room-${room.id.replace(/_/g, '-')}${up ? '' : '-closed'}`)
        oneLine(b, size)
        expect(b.name === room.name, `the bar names the room "${b.name}", not "${room.name}"`)
        expect(b.pickers === (readsLens(room) ? 2 : 0), `the bar has ${b.pickers} pickers`)
        expect(up ? b.light === 'connected' : b.light !== 'connected' && b.light !== '', `the MUD's light says "${b.light}"`)
        expect(b.role === '', `the bar shows the role "${b.role}" with nobody logged in`)
        const jobs = await jobsLine()
        expect(b.jobs === jobs.text, `the jobs button reads "${b.jobs}"; the backend's jobs make it "${jobs.text}"`)
        // its doors (ROOM-48): the layout's, in its order, each a link to that room's address with the capture and the lens carried along
        const listed = await (await doorList(room)).getByRole('listitem').evaluateAll(items => items.map(li => {
          const link = li.querySelector('a')
          return { text: li.textContent.trim(), href: link ? link.getAttribute('href') : null }
        }))
        const doors = [...(room.id === layout.entrance ? [['outside (the front door)', null]] : []), ...beside(room.id).map(id => [byId[id].name, `/rooms/${id}`])]
        expect(same(listed.map(d => [d.text, d.href && d.href.split('?')[0]]), doors),
          `its doors read ${listed.map(d => `${d.text}${d.href ? '' : ' (no link)'}`).join(', ') || 'nothing'}; the layout's are ${doors.map(d => d[0]).join(', ')}`)
        const carried = new URL(page.url()).searchParams
        for (const door of listed.filter(d => d.href)) {
          const query = new URLSearchParams(door.href.split('?')[1] || '')
          expect(query.get('session') === carried.get('session') && query.get('lens') === carried.get('lens'), `the door to ${door.text} does not carry the capture and the lens: ${door.href}`)
        }
        if (readsLens(room)) {
          await page.keyboard.press('Escape')
          await until(async () => (await doorLists().count()) === 0, "the doors' menu did not close")
        }
        const refusedHere = [...new Set(refused.slice(refusedBefore))]
        expect(!refusedHere.length, `refused: ${refusedHere.join(', ')}`)
      })
    }

    await check(size, `the jobs button opens its list, which is the backend's (${mud})`, async () => {
      place = 'the jobs list'
      await page.goto(address(hall))
      await opened(hall)
      const jobs = await jobsLine()
      await page.getByRole('button', { name: jobs.text, exact: true }).click()
      if (jobs.active) await until(async () => (await page.getByRole('button', { name: 'cancel' }).count()) === jobs.active, `the list does not show ${jobs.active} jobs`)
      else await page.getByText('No jobs are queued or running.', { exact: true }).waitFor({ timeout: 5000 })
      await page.getByRole('button', { name: jobs.text, exact: true }).click()
      await until(async () => (await page.getByText('No jobs are queued or running.').count()) === 0 || jobs.active > 0, 'the list did not close')
    })

    if (up) {
      await check(size, 'a fresh page leaves one connection to the MUD open', async () => {
        const before = sockets.length
        await page.goto(address(hall))
        await opened(hall)
        await page.waitForTimeout(3000)
        const mine = sockets.slice(before)
        const open = mine.filter(s => s.open).length
        expect(open === 1, `${open} connections are open (${mine.length} were opened)`)
      })
    }

    // ---- The chosen capture and lens, carried ----
    await check(size, 'the chosen capture and lens go from the observatory through the library and the hall to the lens workshop, and the view comes back', async () => {
      place = 'carried'
      const library = roomOf('library')
      await page.goto(address(observatory))
      await reads(VIEW.session, VIEW.lens)
      await jumpTo(library.id)
      await until(() => pathname() === `/rooms/${library.id}`, () => `the jump box led to ${pathname()}`)
      expect(param('session') === VIEW.session && param('lens') === VIEW.lens, `in the library the address holds ${param('session')} and ${param('lens')}`)
      await page.getByRole('link', { name: 'Institute', exact: true }).click()
      await until(() => pathname() === `/rooms/${hall.id}`, () => `the Institute tab led to ${pathname()}`)
      expect(param('session') === VIEW.session && param('lens') === VIEW.lens, `in the hall the address holds ${param('session')} and ${param('lens')}`)
      await page.getByRole('button', { name: workshop.name, exact: true }).click()
      await page.getByRole('complementary', { name: 'The room chosen' }).getByRole('button', { name: 'Go in' }).click()
      await until(() => pathname() === `/rooms/${workshop.id}`, () => `Go in led to ${pathname()}`)
      await reads(VIEW.session, VIEW.lens)
      expect(param('pick') === null, "the map's own choice went along to the workshop")
      await jumpTo(observatory.id)
      await until(() => pathname() === `/rooms/${observatory.id}`, () => `the jump box led to ${pathname()}`)
      await reads(VIEW.session, VIEW.lens)
      expect(param('sel') === VIEW.sel, `back in the observatory the chosen node is ${param('sel')}, not ${VIEW.sel}`)
    })

    // ---- The app's addresses: where it opens, and where the old pages' addresses lead ----
    await check(size, "the app opens on the entrance hall; the old Layers and Build addresses lead to the observatory and the lens workshop with the view kept; an address nothing holds leads to the hall; the bar's one link is Institute", async () => {
      place = 'addresses'
      await page.goto(APP)
      await until(() => pathname() === `/rooms/${hall.id}`, () => `the app opened on ${pathname()}`)
      await opened(hall)
      for (const gone of ['Layers', 'Build']) expect((await page.getByRole('link', { name: gone, exact: true }).count()) === 0, `the bar still has a ${gone} link`)
      expect((await page.getByRole('link', { name: 'Institute', exact: true }).count()) === 1, 'the bar has no Institute link')
      await shot(size, 'opens-on-the-hall')
      const query = `session=${VIEW.session}&lens=${VIEW.lens}&sel=${VIEW.sel}`
      await page.goto(`${APP}/layers?${query}`)
      await until(() => pathname() === `/rooms/${observatory.id}`, () => `the old Layers address led to ${pathname()}`)
      await reads(VIEW.session, VIEW.lens)
      expect(param('sel') === VIEW.sel, `from the old Layers address the chosen node is ${param('sel')}, not ${VIEW.sel}`)
      await page.goto(`${APP}/build?${query}`)
      await until(() => pathname() === `/rooms/${workshop.id}`, () => `the old Build address led to ${pathname()}`)
      await reads(VIEW.session, VIEW.lens)
      await page.goto(`${APP}/attic?${query}`)
      await until(() => pathname() === `/rooms/${hall.id}`, () => `an address nothing holds led to ${pathname()}`)
      expect(param('session') === VIEW.session, 'the view did not come along to the hall')
    })

    // ---- A show command, arriving in each kind of room ----
    const kinds = ['entrance', 'simulation', 'library', 'studies', 'meeting', 'cold_storage', 'department'].map(roomOf).filter(Boolean)
    const placeOnly = layout.rooms.find(r => !hasPage(r) && !r.corridor)
    await check(size, `a show command opens its view in the observatory from ${[...kinds, placeOnly].filter(Boolean).map(r => r.name.toLowerCase()).join(', ')}`, async () => {
      for (const room of [...kinds, placeOnly].filter(Boolean)) {
        place = `show in ${room.name}`
        await page.goto(address(room))
        await opened(room)
        await page.waitForTimeout(800)
        const sent = await show({ ...VIEW })
        expect(sent.ok(), `the backend answered ${sent.status()} to the command`)
        await until(() => pathname() === `/rooms/${observatory.id}` && param('session') === VIEW.session && param('lens') === VIEW.lens && param('sel') === VIEW.sel,
          () => `from ${room.name.toLowerCase()} the page is ${pathname()}${new URL(page.url()).search}`, 12000)
      }
    })

    // ---- The entrance hall ----
    const box = page.getByRole('complementary', { name: 'The room chosen' })
    const under = async heading => (await box.locator('h3', { hasText: heading }).locator('xpath=following-sibling::ul[1]/li').allTextContents()).map(norm)
    const crowded = layout.rooms.filter(r => peopleIn(r.id).length > LISTED)[0]
    const chosen = [roomOf('department'), layout.rooms.find(r => r.corridor), roomOf('meeting'), placeOnly, crowded, hall].filter(Boolean)
    await check(size, `the hall: its line on what the MUD is, above the map; the map has every room of the layout; the box shows a chosen room's sentence, description, doors and people as the layout and the roster give them (${chosen.map(r => r.name.toLowerCase()).join(', ')})`, async () => {
      place = hall.name
      await page.goto(address(hall))
      await opened(hall)
      // the one line that says what the MUD is (ROOM-47): the card's words, above the map
      const said = page.getByRole('region', { name: 'Map of the institute' }).getByText(/^The institute is also a text world/)
      await said.waitFor({ timeout: 8000 })
      const words = norm(await said.innerText())
      expect(words === 'The institute is also a text world, a MUD. The terminal below walks these same rooms: type connect guest to look around.', `the hall's line on the MUD reads "${words}"`)
      const [lineBox, planBox] = [await said.boundingBox(), await page.getByRole('group', { name: 'Floor plan of the institute' }).boundingBox()]
      expect(lineBox.y + lineBox.height <= planBox.y + 1, `the line on the MUD is not above the map (it ends at ${Math.round(lineBox.y + lineBox.height)}, the map starts at ${Math.round(planBox.y)})`)
      const drawn = await page.getByRole('group', { name: 'Floor plan of the institute' }).getByRole('button').evaluateAll(list => list.map(el => el.getAttribute('aria-label')))
      expect(same([...drawn].sort(), layout.rooms.map(r => r.name).sort()), `the map has ${drawn.length} rooms; the layout ${layout.rooms.length}`)
      for (const room of chosen) {
        await page.getByRole('button', { name: room.name, exact: true }).click()
        await box.getByRole('heading', { level: 2, name: room.name, exact: true }).waitFor({ timeout: 8000 })
        expect(param('pick') === room.id, `${room.name}: the address holds pick=${param('pick')}`)
        const shown = (await box.locator('p').allTextContents()).map(norm)
        const department = layout.departments.find(d => d.id === room.department)
        expect(!department || shown.includes(norm(department.name)), `${room.name}: its department is not named`)
        expect(shown.includes(norm(room.summary)) && shown.includes(norm(room.description)), `${room.name}: its sentence or its description is missing`)
        const opens = shown.filter(text => /^Opens .* in the app\.$/.test(text) || text === 'In the MUD only: it opens no room in the app.')
        const wanted = room.corridor ? [] : [room.opens ? 'opens' : 'In the MUD only: it opens no room in the app.']
        expect(opens.length === wanted.length && (room.corridor || (room.opens ? /^Opens /.test(opens[0]) : opens[0] === wanted[0])), `${room.name}: its line on what it opens reads "${opens.join(' / ')}"`)
        expect((await box.getByRole('button', { name: 'Go in' }).count()) === (hasPage(room) ? 1 : 0), `${room.name}: Go in is ${hasPage(room) ? 'missing' : 'offered for a room with no page'}`)
        for (const note of [...room.notes, ...(room.stairs ? [room.stairs] : [])]) expect(shown.includes(norm(note)), `${room.name}: a note is missing: "${norm(note).slice(0, 50)}"`)
        const doors = [...(room.id === layout.entrance ? ['outside (the front door)'] : []),
          ...layout.doors.flatMap(([a, b]) => (a === room.id ? [b] : b === room.id ? [a] : [])).map(id => byId[id].name)]
        expect(same(await under('Doors to'), doors), `${room.name}: the box lists the doors ${(await under('Doors to')).join(', ')}; the layout's are ${doors.join(', ')}`)
        const linked = await box.locator('h3', { hasText: 'Doors to' }).locator('xpath=following-sibling::ul[1]/li/a').evaluateAll(links => links.map(a => a.getAttribute('href').split('?')[0]))
        expect(same(linked, beside(room.id).map(id => `/rooms/${id}`)), `${room.name}: the box's doors are links to ${linked.join(', ') || 'nothing'}`)
        const here = peopleIn(room.id)
        const people = [...here.slice(0, LISTED).map(personLine).map(norm), ...(here.length > LISTED ? [`and ${here.length - LISTED} more; go in to read their cards`] : [])]
        await until(async () => same(await under('Who is here'), people), async () => `${room.name}: the box lists ${(await under('Who is here')).join(', ') || 'nobody'}; the roster places ${people.join(', ') || 'nobody'}`, 15000)
      }
      const cards = () => box.getByRole('region', { name: 'In the hall' }).getByRole('article').evaluateAll(list => list.map(el => el.getAttribute('aria-label')))
      await until(async () => same(await cards(), peopleIn(hall.id).map(p => p.name)), async () => `in the hall the cards are ${(await cards()).join(', ')}; the roster places ${peopleIn(hall.id).map(p => p.name).join(', ')}`, 15000)
      await shot(size, 'hall-chosen')
    })

    await check(size, 'the hall: Go in and a double click open a room\'s page; the two exports hold the layout and say where they came from', async () => {
      place = hall.name
      const target = roomOf('studies')
      await page.goto(address(hall))
      await opened(hall)
      await page.getByRole('button', { name: target.name, exact: true }).click()
      await box.getByRole('button', { name: 'Go in' }).click()
      await until(() => pathname() === `/rooms/${target.id}`, () => `Go in led to ${pathname()}`)
      await page.goto(address(hall))
      await opened(hall)
      await page.getByRole('button', { name: target.name, exact: true }).dblclick()
      await until(() => pathname() === `/rooms/${target.id}`, () => `a double click led to ${pathname()}`)
      await page.goto(address(hall))
      await opened(hall)
      const section = page.getByRole('region', { name: 'Map of the institute' })
      const svg = await saved(() => section.getByRole('button', { name: 'SVG', exact: true }).click())
      expect(svg.name === 'institute-plan.svg', `the drawing is saved as ${svg.name}`)
      const recipe = JSON.parse(((/<metadata>(.*?)<\/metadata>/s.exec(svg.text) || [])[1] || '{}').replace(/&lt;/g, '<'))
      expect(recipe.version === layout.version && /layout\.yaml$/.test(recipe.layout || ''), `the drawing's note says version ${recipe.version} of ${recipe.layout}; the layout is version ${layout.version}`)
      const missing = layout.rooms.filter(r => !svg.text.includes(r.name.split(' ')[0]))
      expect(!missing.length, `the drawing does not name ${missing.map(r => r.name).join(', ')}`)
      const json = await saved(() => section.getByRole('button', { name: 'JSON', exact: true }).click())
      expect(json.name === 'institute-layout.json', `the data is saved as ${json.name}`)
      const data = JSON.parse(json.text)
      expect(same(data.layout, layout), "the saved layout is not the backend's")
      expect(data.recipe && data.recipe.version === layout.version, 'the saved data does not say which version it is')
    })

    // ---- The studies room ----
    const studiesRoom = roomOf('studies')
    const nav = page.getByRole('navigation', { name: 'The studies' })
    const listed = async () => (await nav.locator('section').evaluateAll(sections => sections.map(s => ({
      heading: s.querySelector('h2').textContent.replace(/\s+/g, ' ').trim(),
      titles: [...s.querySelectorAll('li button > span:first-child')].map(el => el.textContent.replace(/\s+/g, ' ').trim()),
    }))))
    const grouped = list => {
      const known = layout.departments.map(d => d.id)
      return [...layout.departments.map(d => ({ heading: d.name, titles: list.filter(s => s.department === d.id).map(s => norm(s.title)) })),
        { heading: 'No department', titles: list.filter(s => !known.includes(s.department)).map(s => norm(s.title)) }]
        .filter(g => g.titles.length).map(g => ({ heading: `${g.heading} (${g.titles.length})`, titles: g.titles }))
    }
    const lists = async (wanted, note) => until(async () => same(await listed(), grouped(wanted)),
      async () => `${note}: the room lists ${JSON.stringify(await listed()).slice(0, 200)}; the backend's studies make ${JSON.stringify(grouped(wanted)).slice(0, 200)}`, 8000)
    await check(size, `the studies room: its ${studies.length} studies by department in the layout's order, each status's studies, a search, as the backend's studies give them`, async () => {
      place = studiesRoom.name
      await page.goto(address(studiesRoom))
      await opened(studiesRoom)
      await lists(studies, 'all studies')
      for (const status of [...new Set(studies.map(s => s.status))]) {
        await nav.getByRole('group', { name: 'Status' }).getByRole('button', { name: status, exact: true }).click()
        await lists(studies.filter(s => s.status === status), `the ${status} studies`)
      }
      await nav.getByRole('group', { name: 'Status' }).getByRole('button', { name: 'all', exact: true }).click()
      const word = (studies[studies.length - 1].title.split(/\s+/).filter(w => w.length > 5)[0] || studies[studies.length - 1].title).toLowerCase()
      await nav.getByPlaceholder('Search titles and questions').fill(word)
      await lists(studies.filter(s => `${s.id} ${s.title} ${s.question}`.toLowerCase().includes(word)), `the studies with "${word}"`)
      await nav.getByPlaceholder('Search titles and questions').fill('')
      await lists(studies, 'all studies again')
      await shot(size, 'studies-list')
    })

    const study = studies.find(s => s.lenses.length && s.findings.some(p => p.endsWith('.md')) && s.ledger.length) || studies[0]
    await check(size, `the studies room: the chosen study ("${study.title}") shows its question, sets, captures, lenses, findings and ledger as its file gives them; a note of it opens; a typed name finds it`, async () => {
      place = studiesRoom.name
      await page.goto(address(studiesRoom))
      await opened(studiesRoom)
      await nav.getByRole('button', { name: study.title }).first().click()
      await until(() => param('study') === study.id, () => `the address holds study=${param('study')}`)
      const article = page.getByRole('region', { name: 'The study chosen' }).getByRole('article', { name: study.title, exact: true })
      await article.waitFor({ timeout: 8000 })
      expect(norm(await article.innerText()).includes(norm(study.question)), 'its question is not shown')
      const count = async (part, item) => article.locator(`section[aria-label="${part}"]`).first().locator(item).count()
      for (const [part, list] of [['Sets', study.sets], ['Captures', study.captures], ['Lenses', study.lenses]]) {
        expect((await count(part, 'ul > li')) === list.length, `${part}: ${await count(part, 'ul > li')} shown, ${list.length} in its file`)
        for (const entry of list) expect((await article.locator(`section[aria-label="${part}"]`).first().getByText(entry, { exact: true }).count()) === 1, `${part}: ${entry} is not shown`)
      }
      expect((await count('Findings', ':scope > ul > li')) === study.findings.length, `Findings: ${await count('Findings', ':scope > ul > li')} shown, ${study.findings.length} in its file`)
      expect((await count(`Ledger (${study.ledger.length})`, ':scope > ol > li')) === study.ledger.length, `the ledger shows ${await count(`Ledger (${study.ledger.length})`, ':scope > ol > li')} lines, not ${study.ledger.length}`)
      await shot(size, 'studies-chosen')
      const path = study.findings.find(p => p.endsWith('.md'))
      if (path) {
        const note = await get(`/api/studies/${study.id}/notes?path=${encodeURIComponent(path)}`)
        const heading = norm((note.text.split('\n').find(l => /^#+\s/.test(l)) || '').replace(/^#+\s*/, '').replace(/[*_`]/g, ''))
        await article.locator('section[aria-label="Findings"]').locator('li', { hasText: path }).getByRole('button', { name: 'Read' }).click()
        await until(() => param('note') === path, () => `the address holds note=${param('note')}`)
        const reader = page.getByRole('article', { name: `The note ${path}`, exact: true })
        await reader.waitFor({ timeout: 8000 })
        await until(async () => (await reader.getByText('Loading the note…').count()) === 0, 'the note did not come', 15000)
        expect(heading && norm(await reader.innerText()).replace(/[*_`]/g, '').includes(heading), `the note does not show its heading "${heading.slice(0, 60)}"`)
        await reader.getByRole('button', { name: 'Back to the study' }).click()
        await until(() => param('note') === null, 'Back to the study kept the note in the address')
      }
      const words = study.title.toLowerCase().split(/\s+/)
      const only = words.find(w => w.length > 3 && studies.filter(s => s.title.toLowerCase().includes(w)).length === 1)
      if (only) {
        await page.goto(`${address(studiesRoom)}?study=${encodeURIComponent(only)}`)
        await until(() => param('study') === study.id, () => `the typed name "${only}" left study=${param('study')} in the address`, 15000)
      }
    })

    // ---- The cold storage room ----
    const cold = roomOf('cold_storage')
    const waiting = peopleIn(cold.id)
    const sections = list => [...layout.departments.map(d => ({ title: d.name, names: list.filter(p => p.kind === 'scientist' && p.department === d.id).map(p => p.name) })),
      { title: 'Guests', names: list.filter(p => p.kind === 'guest').map(p => p.name) }].filter(g => g.names.length)
    const cards = () => page.locator('section[aria-label]').filter({ has: page.locator('article') }).evaluateAll(list => list
      .filter(s => s.querySelector(':scope > h2')).map(s => ({ title: s.getAttribute('aria-label'), names: [...s.querySelectorAll('article')].map(a => a.getAttribute('aria-label')) })))
    await check(size, `the cold storage room: the ${waiting.length} who wait there by the roster, by department in the layout's order and then the guests, each with a card; a search over names and views`, async () => {
      place = cold.name
      await page.goto(address(cold))
      await opened(cold)
      await page.getByText(`${waiting.length} here.`, { exact: false }).waitFor({ timeout: 8000 })
      expect(same(await cards(), sections(waiting)), `the cards are ${JSON.stringify(await cards()).slice(0, 220)}; the roster makes ${JSON.stringify(sections(waiting)).slice(0, 220)}`)
      const sought = waiting[waiting.length - 1].label.toLowerCase()
      const fits = waiting.filter(p => p.name.toLowerCase().includes(sought) || p.label.toLowerCase().includes(sought))
      await page.getByPlaceholder('Search names and views').fill(sought)
      await page.getByText(`${fits.length} here.`, { exact: false }).waitFor({ timeout: 8000 })
      expect(same(await cards(), sections(fits)), `a search for "${sought}" shows ${JSON.stringify(await cards()).slice(0, 200)}`)
      await page.getByPlaceholder('Search names and views').fill('no such view anywhere')
      await page.getByText('Nobody matches "no such view anywhere".', { exact: true }).waitFor({ timeout: 8000 })
      await shot(size, 'cold-storage-search')
    })

    // ---- A refused request: the rest of the page stands ----
    const broken = { status: 500, contentType: 'application/json', body: JSON.stringify({ detail: 'the walk broke this request' }) }
    const refusing = async (pattern, run) => {
      const kept = [refused.length, errors.length]
      await page.route(pattern, route => route.fulfill(broken))
      try { await run() } finally {
        await page.unroute(pattern)
        refused.length = kept[0] // the walk's own refusals are not the backend's
        errors.length = kept[1]
      }
    }
    const department = layout.rooms.find(r => r.opens === 'department' && studies.some(s => s.department === r.department) && peopleIn(r.id).length)
    await check(size, `a refused request leaves the rest of the page standing: the roster in the hall, in the cold storage room and in ${department.name.toLowerCase()}; the studies in the studies room and in ${department.name.toLowerCase()}; a study's note`, async () => {
      place = 'a refused request'
      const stands = async room => {
        const b = await bar(room.name)
        expect(b && b.name === room.name && (await page.getByRole('heading', { level: 1, name: room.name, exact: true }).count()) === 1, `${room.name}: its name or the bar is gone`)
      }
      await refusing('**/api/institute/roster', async () => {
        await page.goto(address(hall))
        await opened(hall)
        await page.getByRole('button', { name: cold.name, exact: true }).click()
        await box.getByRole('heading', { level: 2, name: cold.name, exact: true }).waitFor({ timeout: 8000 })
        expect((await page.getByRole('group', { name: 'Floor plan of the institute' }).getByRole('button').count()) === layout.rooms.length, 'the hall: the map is not whole without the roster')
        expect(same(await under('Who is here'), []), 'the hall: people are listed without the roster')
        await stands(hall)
        await page.goto(address(cold))
        await page.getByText(/^The roster didn't load: /).waitFor({ timeout: 15000 })
        await stands(cold)
        await page.goto(address(department))
        await opened(department)
        const title = studies.find(s => s.department === department.department).title
        await until(async () => (await page.getByText(title, { exact: false }).count()) > 0, `${department.name}: its boards do not name "${title}" without the roster`, 15000)
        await stands(department)
      })
      await refusing('**/api/studies', async () => {
        await page.goto(address(studiesRoom))
        await page.getByText(/^The studies didn't load: /).waitFor({ timeout: 15000 })
        await stands(studiesRoom)
        await page.goto(address(department))
        await page.getByText(/^The studies didn't load: /).waitFor({ timeout: 15000 })
        const onDuty = peopleIn(department.id)[0].name
        await until(async () => norm(await page.getByRole('region', { name: 'Working here' }).innerText()).includes(onDuty), `${department.name}: ${onDuty} is not named as working there without the studies`, 15000)
        await stands(department)
      })
      const path = study.findings.find(p => p.endsWith('.md'))
      if (path) {
        await refusing('**/api/studies/*/notes*', async () => {
          await page.goto(`${address(studiesRoom)}?study=${study.id}&note=${encodeURIComponent(path)}`)
          await page.getByText(/^The note didn't load: /).waitFor({ timeout: 15000 })
          expect((await nav.locator('li button').count()) === studies.length, 'the studies room: its list is not whole beside a note that did not load')
          await stands(studiesRoom)
        })
      }
    }, { quiet: true })

    // ---- With the MUD up: a guest's tour on one connection, and a visitor's limits ----
    if (!up) {
      if (!ONLY) results.push(`${size.name} | a guest's tour of every room on one connection; a visitor in the observatory and the lens workshop | not run: the MUD is closed`)
      continue
    }
    let guest = false
    let held = 0
    await check(size, 'a guest connects in the entrance hall, and the bar says Visitor', async () => {
      place = 'the tour'
      await page.goto(address(hall))
      await opened(hall)
      await unfold()
      await welcomed()
      await type('connect guest')
      await until(async () => (await standing()) === hall.name, async () => `the guest was not let in: the dock says "${await dock()}"`, 20000)
      await until(async () => (await bar(hall.name)).role === 'Visitor', async () => `the bar's role reads "${(await bar(hall.name)).role}"`)
      held = sockets.length
      guest = true
    })
    if (!guest) continue

    let pageRoom = hall.id
    const tour = layout.rooms.filter(r => r.id !== hall.id)
    for (const room of tour.slice(0, TYPED - 1)) {
      await check(size, `the tour, walked into in the MUD: ${room.name}: ${hasPage(room) ? 'the page follows' : 'the page stays where it was'}`, async () => {
        place = 'the tour'
        const name = await standing() // the room the dock names
        const here = (layout.rooms.find(r => r.name === name) || hall).id
        for (const step of way(here, room.id)) {
          await type(byId[step].name.toLowerCase())
          await inRoom(byId[step].name)
          if (hasPage(byId[step])) pageRoom = step
        }
        await until(() => pathname() === `/rooms/${pageRoom}`, () => `the page is ${pathname()}, not /rooms/${pageRoom}`, 10000)
        await page.waitForTimeout(500)
        expect(pathname() === `/rooms/${pageRoom}`, `the page moved on to ${pathname()}`)
        if (hasPage(room)) await page.getByRole('heading', { level: 1, name: room.name, exact: true }).waitFor({ timeout: 15000 })
        const b = await bar(byId[pageRoom].name)
        expect(b.role === 'Visitor' && b.light === 'connected', `the bar says "${b.role}" and the MUD's light "${b.light}"`)
      })
    }
    for (const room of tour.slice(TYPED - 1)) {
      await check(size, `the tour, chosen in the app with the terminal folded: ${room.name}: the character is there`, async () => {
        place = 'the tour'
        expect(hasPage(room), `${room.name} has no page to choose`)
        await fold()
        await jumpTo(room.id)
        await until(() => pathname() === `/rooms/${room.id}`, () => `the jump box led to ${pathname()}`, 10000)
        await inRoom(room.name)
        await page.getByRole('heading', { level: 1, name: room.name, exact: true }).waitFor({ timeout: 15000 })
        const b = await bar(room.name)
        expect(b.role === 'Visitor' && b.light === 'connected', `the bar says "${b.role}" and the MUD's light "${b.light}"`)
      })
    }
    await check(size, `the tour of ${layout.rooms.length} rooms was made on one connection: none opened or closed since the guest came in, and look still answers`, async () => {
      const last = tour[tour.length - 1]
      expect(sockets.length === held, `${sockets.length - held} more connections were opened during the tour`)
      expect(sockets.filter(s => s.open).length >= 1, 'no connection is open')
      await tall(20)
      await type('look')
      await until(async () => {
        const r = (await rows()).filter(Boolean)
        const at = r.lastIndexOf('> look')
        return at >= 0 && r.slice(at + 1).some(row => row === last.name)
      }, `look did not print ${last.name}`, 12000)
    })

    // a visitor's limits: what is on with nobody logged in and off for the guest
    for (const [kind, room] of [['observatory', observatory], ['workshop', workshop]]) {
      await check(size, `a visitor in the ${room.name.toLowerCase()}: both pickers are off, whatever starts a job is off, and the page sends nothing that writes`, async () => {
        place = `a visitor in ${room.name}`
        expect(fresh[kind], `the ${room.name.toLowerCase()}'s controls with nobody logged in were not read`)
        const writesBefore = writes.length
        const sent = await show({ ...(kind === 'observatory' ? VIEW : { session: VIEW.session, lens: VIEW.lens }), workspace: kind })
        expect(sent.ok(), `the backend answered ${sent.status()} to the command`)
        await until(() => pathname() === `/rooms/${room.id}`, () => `the show command left the page at ${pathname()}`, 12000)
        await reads(VIEW.session, VIEW.lens)
        if (kind === 'observatory') await until(async () => (await page.locator('canvas').count()) >= 2, 'its charts are not drawn', 25000)
        await fold()
        await judged(kind)
        const now = await steady()
        const b = await bar(room.name)
        expect(b.role === 'Visitor', `the bar's role reads "${b.role}"`)
        const pickers = now.filter(c => c.bar && /^(Capture|Lens|Choose)/.test(c.key) && !/: its doors$/.test(c.key)) // the room's name is a button too
        expect(pickers.length === 2 && pickers.every(c => c.off), `the pickers: ${pickers.map(c => `${c.key.slice(0, 12)} ${c.off ? 'off' : 'on'}`).join(', ')}`)
        const was = Object.fromEntries(fresh[kind].filter(c => !c.bar).map(c => [c.key, c]))
        const is = Object.fromEntries(now.filter(c => !c.bar).map(c => [c.key, c]))
        for (const start of MUST_BE_OFF[kind]) {
          const key = Object.keys(was).find(k => k.startsWith(start))
          expect(key && !was[key].off, `"${start}…" was not found, on, with nobody logged in: the walk's list is out of date`)
          expect(is[key] && is[key].off, `"${key}" is ${is[key] ? 'on' : 'gone'} for a visitor`)
        }
        const on = Object.keys(is).filter(k => !is[k].off && STARTS_OR_WRITES.test(k.replace(/^[▸▾]\s*/, '')) && !/^[▸▾]/.test(k))
        expect(!on.length, `on for a visitor: ${on.join(', ')}`)
        const fresh2 = writes.slice(writesBefore)
        expect(!fresh2.length, `the page sent ${fresh2.join(', ')}`)
        const off = Object.keys(is).filter(k => is[k].off && was[k] && !was[k].off)
        const why = off.filter(k => /visitor/i.test(is[k].why))
        notes.push(`${size.name} | off for a visitor in the ${room.name.toLowerCase()} and on with nobody logged in (${off.length}; ${why.length} say why in their hint): ${off.map(k => k.slice(0, 28)).join('; ')}`)
        await shot(size, `visitor-${kind}`)
      })
      await check(size, `a visitor in the ${room.name.toLowerCase()}: the bar along the top is on one line, with nothing cut and nothing past the window's edge`, async () => {
        oneLine(await bar(room.name), size)
      })
    }

    // by doors alone (ROOM-48): no map, no jump box, nothing typed
    const lab = roomOf('lab')
    await check(size, `a visitor goes from the ${hall.name.toLowerCase()} to the ${lab.name.toLowerCase()} and back by doors alone, the character following`, async () => {
      place = 'by doors alone'
      await fold()
      await jumpTo(hall.id)
      await until(() => pathname() === `/rooms/${hall.id}`, () => `the jump box led to ${pathname()}`, 10000)
      await inRoom(hall.name)
      const walked = [hall.name]
      for (const [from, to] of [[hall.id, lab.id], [lab.id, hall.id]]) {
        let here = from
        for (const step of way(from, to)) {
          await takeDoor(byId[here], byId[step])
          await inRoom(byId[step].name)
          walked.push(byId[step].name)
          here = step
        }
      }
      oneLine(await bar(hall.name), size)
      notes.push(`${size.name} | by doors alone: ${walked.join(' > ')}`)
    })

    await check(size, 'the guest leaves', async () => {
      await type('quit')
      await page.waitForTimeout(1200)
    })
  }

  return { results, notes, warnings: Object.entries(warnings).map(([said, places]) => `${said} (${[...places].join(', ')})`).slice(0, 30), refused: [...new Set(refused)].sort(), errors: real([...new Set(errors)]).slice(0, 12) }
}
