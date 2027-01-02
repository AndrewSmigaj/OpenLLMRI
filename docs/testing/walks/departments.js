// The departments' walk (the new app's step 8, docs/plans/new-app-step-8.md): the four departments'
// pages and the polysemy lab's, in a real browser against the real backend, at desktop and laptop
// sizes, with pictures into screens/new-app/departments/walk/. Run it with the Playwright tool's
// "run code" call (filename: this file) while the backend (no model needed) and the app are up.
//
// What a board must list is counted here from the backend's own replies (GET /api/studies, the
// captures' lens lists, the roster and the layout), not from the app's code, and compared with the
// page. Every link of every study is read; one of each kind is followed to where it lands.
//
// The lab is walked twice. With the MUD closed (its containers stopped) the lab's page must open its
// preset from the backend alone; with the MUD up, a guest walks from the entrance hall into the lab
// and types the lab's `lens` lines. The walk reads the dock's line to know which of the two it is
// in, and says so in each of those lines. As a guest it can only list and show: it starts no job,
// writes nothing, and its one `lens build` is the refusal a visitor gets. Its `show` commands reach
// every open app, so close other windows of the app first. It returns one line per check: ok, or
// what went wrong; and every request the backend refused.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/departments/walk'
  const LAB = 'polysemy_lab'
  const OTHER = 'session=session_673360a5&lens=framing-k4-auto-levels' // a view of another capture than the lab's
  const SECOND = 'tank-k5-pca50' // another lens on the lab's capture
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const SHOWN = 8 // the recent results shown before the line that shows them all
  const results = []
  const errors = []
  const refused = []
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('response', r => { if (r.status() >= 400) refused.push(`${r.status()} ${new URL(r.url()).pathname}`) })

  const expect = (condition, note) => { if (!condition) throw new Error(note) }
  const until = async (test, note, ms = 8000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? note() : note)
      await page.waitForTimeout(150)
    }
  }
  const seen = (locator, note, least = 1) => until(async () => (await locator.count()) >= least, note)
  const path = () => new URL(page.url()).pathname
  const param = key => new URL(page.url()).searchParams.get(key)
  const where = () => { const u = new URL(page.url()); return u.pathname + u.search }
  const at = (wanted, note, ms = 8000) => until(() => where() === wanted, () => `${note}: the address is ${where()}, not ${wanted}`, ms)
  const lands = (room, params, note) => until(
    () => path() === `/rooms/${room}` && Object.entries(params).every(([k, v]) => param(k) === v),
    () => `${note}: the address is ${where()}`)
  const norm = text => String(text).replace(/\s+/g, ' ').trim()
  const same = (found, wanted, what) => expect(JSON.stringify(found) === JSON.stringify(wanted),
    `${what}: the page has ${JSON.stringify(found).slice(0, 150)}, the backend ${JSON.stringify(wanted).slice(0, 150)}`)
  const shot = (size, name) => page.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` })
  const get = async route => {
    const reply = await page.request.get(`${API}${route}`)
    expect(reply.ok(), `the backend answered ${reply.status()} for ${route}`)
    return reply.json()
  }
  const show = view => page.request.post(`${API}/api/commands`, { data: { verb: 'show', by: 'the-walk', view } })
  // a refused request is logged by the browser as an error too, and so is the terminal's connection while
  // the MUD is closed; refused requests are listed apart, and the lab's lines say which state the MUD is in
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
      results.push(`${size.name} | ${line} | FAILED: ${String(e.message || e).split('\n')[0].slice(0, 260)}`)
    }
  }

  // ---- What the backend holds, counted here ----
  const studies = await get('/api/studies')
  const { layout } = await get('/api/institute/layout')
  const roster = await get('/api/institute/roster')
  const preset = await get(`/api/institute/labs/${LAB}`)
  const roomOf = opens => layout.rooms.find(r => r.opens === opens).id
  const [WORKSHOP, OBSERVATORY, STUDIES, STORAGE] = ['workshop', 'observatory', 'studies', 'cold_storage'].map(roomOf)
  const OWN = `session=${preset.session_id}&lens=${preset.lens}` // the lab's own view, as its preset names it
  const lensLists = {}
  const lensesOf = async capture => {
    if (!(capture in lensLists)) lensLists[capture] = await get(`/api/sessions/${capture}/lenses`)
    return lensLists[capture]
  }
  const scoreLine = lens => {
    const best = lens.validation && lens.validation.best
    if (!best) return 'not validated'
    const axis = lens.validation.axis || (lens.contrast ? `${lens.contrast.label_a} against ${lens.contrast.label_b}` : 'label')
    return `κ ${best.kappa.toFixed(2)} at L${best.layer} · ${axis}`
  }
  const expected = {}
  const departments = layout.rooms.filter(r => r.opens === 'department')
  for (const room of departments) {
    const id = room.department || room.id
    const own = studies.filter(s => !('error' in s) && s.department === id)
    const captures = [...new Set(own.flatMap(s => s.captures))]
    const rows = []
    for (const capture of captures) {
      for (const lens of (await lensesOf(capture)).filter(l => !l.legacy)) {
        rows.push({ session: capture, lens: lens.name, at: lens.created_at || '', line: `${scoreLine(lens)}${lens.state ? ` · ${lens.state}` : ''}` })
      }
    }
    const when = row => (row.at ? Date.parse(row.at) : Number.NEGATIVE_INFINITY)
    rows.sort((a, b) => when(b) - when(a) || a.session.localeCompare(b.session) || a.lens.localeCompare(b.lens))
    const listed = (roster.roster.departments.find(d => d.department === id) || { scientists: [] }).scientists
    expected[room.id] = {
      studies: own,
      questions: own.filter(s => s.status !== 'finished'),
      findings: own.flatMap(s => s.ledger.map((entry, line) => ({ study: s, entry, line })).filter(f => f.entry.status === 'proposed')),
      results: rows,
      onDuty: listed.filter(s => roster.where[s.id] === room.id).map(s => s.name || s.label),
      // every door the layout gives the room, in its order: rooms without a page among them (ROOM-48)
      doors: layout.doors.flatMap(([a, b]) => (a === room.id ? [b] : b === room.id ? [a] : [])).map(door => layout.rooms.find(r => r.id === door)),
    }
  }

  // ---- Reading the pages ----
  const boards = () => page.getByRole('navigation', { name: "The department's boards" })
  // a room's doors, under its line at the top of its page
  const doorList = () => page.getByRole('list', { name: 'Doors', exact: true }).first()
  const boardButton = title => boards().getByRole('button', { name: new RegExp(`^${title} \\(\\d+\\)$`) })
  const boardCount = async title => ((await boardButton(title).count())
    ? Number(((await boardButton(title).innerText()).match(/\((\d+)\)/) || [])[1]) : NaN) // NaN: the board is not there yet
  const board = title => boards().getByRole('region', { name: title, exact: true })
  const openBoard = async title => {
    if ((await boardButton(title).getAttribute('aria-expanded')) !== 'true') await boardButton(title).click()
    await seen(board(title), `the board "${title}" did not open`)
  }
  const rowsOf = async (title, selector) => (await board(title).locator(selector).allInnerTexts()).map(norm)
  // The day a board gives a time: the viewer's own day, by the app's rule (utils/boards.ts), worked out in the page
  const dayOf = at => page.evaluate(time => (Number.isNaN(Date.parse(time)) ? time.slice(0, 10)
    : new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(Date.parse(time))), at)
  const chosen = () => page.getByRole('region', { name: 'The study chosen' })
  const article = study => chosen().getByRole('article', { name: study.title, exact: true })
  const hrefs = (study, part) => article(study).getByRole('region', { name: part, exact: true }).getByRole('link')
    .evaluateAll(links => links.map(a => a.getAttribute('href')))
  const toDepartment = async (room, query = '') => {
    await page.goto(`${APP}/rooms/${room.id}${query}`)
    await seen(boards(), `the boards of ${room.name} did not come`, 1)
    const wanted = expected[room.id].results.length
    await until(async () => (await boardCount('Recent results')) === wanted && (await boardCount('Studies')) === expected[room.id].studies.length,
      () => `the boards of ${room.name} did not settle on ${wanted} recent results`, 20000)
  }
  // the top bar's two pickers, each found by its label's first word (a label's text holds its options' too)
  const capturePicker = () => page.locator('label', { hasText: /^Capture/ }).first().locator('select')
  const lensPicker = () => page.locator('label', { hasText: /^Lens/ }).first().locator('select')
  const drawn = (ms = 20000) => until(async () => (await page.locator('[data-panel][id="charts"] canvas').count()) >= 2,
    () => `the charts are not drawn at ${where()}`, ms)
  const reads = async () => {
    await page.getByRole('button', { name: /Fold Clusters|Open Clusters/ }).waitFor({ timeout: 20000 })
    await drawn()
    await page.waitForTimeout(600)
  }
  // The dock's line: "MUD terminal <status> · <room>" and, last, "open" when it is folded or "fold" when it is open
  const dock = async () => norm(await page.getByText('MUD terminal').locator('..').innerText())
  const folded = async () => /open$/.test(await dock())
  const mudUp = async () => {
    await page.goto(`${APP}/rooms/${layout.entrance}`)
    await page.waitForTimeout(3000)
    return / connected/.test(await dock())
  }
  const terminal = async () => (await page.locator('.xterm-rows').innerText()).replace(/\u00a0/g, ' ').replace(/\n/g, '')
  const type = async line => {
    const box = page.getByPlaceholder('Enter command...')
    await box.fill(line)
    await box.press('Enter')
  }
  // What the MUD answered to the last line typed (the terminal shows only its last rows)
  const answered = (line, pattern, note) => until(async () => {
    const text = await terminal()
    const from = text.lastIndexOf(`> ${line}`)
    return from >= 0 && pattern.test(text.slice(from))
  }, note, 10000)
  // The MUD takes a line once its welcome stands on the screen: the banner's closing rule with the prompt
  // under it. The app's terminal connects twice on a fresh page, so the welcome must stand for a second
  const welcomed = async () => {
    let stood = 0
    await until(async () => {
      const rows = (await page.locator('.xterm-rows').innerText()).split('\n').map(row => row.replace(/\u00a0/g, ' ').trimEnd()).filter(Boolean)
      stood = rows.length >= 2 && rows[rows.length - 1] === '>' && /^=+$/.test(rows[rows.length - 2]) ? stood + 1 : 0
      if (stood < 3) await page.waitForTimeout(450)
      return stood >= 3
    }, "the MUD's welcome did not come", 20000)
  }
  const inRoom = name => until(async () => (await dock()).includes(`· ${name} `), () => `the character is not in ${name}`, 10000)

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })

    // ---- The four departments ----
    for (const room of departments) {
      const e = expected[room.id]

      await check(size, `${room.name}: who is working there and the four boards' counts, against the backend`, async () => {
        await toDepartment(room)
        const band = page.getByRole('region', { name: 'Working here' })
        await seen(band.getByRole('button', { name: `Working here (${e.onDuty.length})` }), `the band does not say ${e.onDuty.length} are working here`)
        for (const name of e.onDuty) await seen(band.getByText(name), `${name} is not named as working here`)
        if (!e.onDuty.length) await seen(band.getByText('No one is on duty here yet.'), 'an empty department does not say no one is on duty')
        for (const [title, wanted] of [['Studies', e.studies.length], ['Open questions', e.questions.length],
          ['Findings proposed', e.findings.length], ['Recent results', e.results.length]]) {
          const found = await boardCount(title)
          expect(found === wanted, `${title}: the page says ${found}, the backend ${wanted}`)
        }
        expect((await boardButton('Studies').getAttribute('aria-expanded')) === 'true', 'the studies board is not open on arriving')
        expect((await boardButton('Recent results').getAttribute('aria-expanded')) === 'false', 'the recent results are not folded on arriving')
        await shot(size, `${room.id}-arriving`)
      })

      await check(size, `${room.name}: each board lists what the backend holds, in its order`, async () => {
        await toDepartment(room)
        if (!e.studies.length) {
          await seen(board('Studies').getByText('No studies yet.'), 'an empty department does not say it has no studies')
          await seen(chosen().getByText('No study belongs to this department yet.'), 'the panel does not say no study belongs here')
          await openBoard('Recent results')
          await seen(board('Recent results').getByText('No captures yet.'), 'the recent results do not say there are no captures')
          return
        }
        same(await rowsOf('Studies', 'button > span:first-child'), e.studies.map(s => norm(s.title)), 'Studies')
        await openBoard('Open questions')
        same(await rowsOf('Open questions', 'button > span:last-child'), e.questions.map(s => norm(`${s.title} · ${s.status}`)), 'Open questions')
        same(await rowsOf('Open questions', 'button > span:first-child'), e.questions.map(s => norm(s.question)), 'the questions themselves')
        await openBoard('Findings proposed')
        same(await rowsOf('Findings proposed', 'button > span:first-child'), e.findings.map(f => norm(f.entry.idea)), 'Findings proposed')
        await openBoard('Recent results')
        same(await rowsOf('Recent results', 'a code'), e.results.slice(0, SHOWN).map(r => r.lens), 'Recent results, the newest')
        const first = norm(await board('Recent results').getByRole('link').first().innerText())
        const top = e.results[0]
        for (const part of [top.lens, top.at ? await dayOf(top.at) : 'no date', top.line, top.session]) {
          expect(first.includes(norm(part)), `the newest result reads "${first}", without "${part}"`)
        }
        if (e.results.length > SHOWN) {
          await board('Recent results').getByRole('button', { name: `Show all ${e.results.length}` }).click()
          await seen(board('Recent results').getByRole('link'), 'not every recent result is shown', e.results.length)
          same(await rowsOf('Recent results', 'a code'), e.results.map(r => r.lens), 'Recent results, all of them')
          const wantedLinks = e.results.map(r => `/rooms/${WORKSHOP}?session=${encodeURIComponent(r.session)}&lens=${encodeURIComponent(r.lens)}`)
          same(await board('Recent results').getByRole('link').evaluateAll(links => links.map(a => a.getAttribute('href'))), wantedLinks, "the results' links")
        }
        await shot(size, `${room.id}-boards-open`)
      })

      if (!e.studies.length) continue

      await check(size, `${room.name}: each study opens beside the boards, its captures pointing to the lens workshop and its lenses to the observatory`, async () => {
        await toDepartment(room)
        for (const study of e.studies) {
          await board('Studies').locator('button').filter({ hasText: study.title }).first().click()
          await until(() => param('study') === study.id, () => `choosing "${study.title}" left the address at ${where()}`)
          await seen(article(study), `the panel of "${study.title}" did not open`)
          await seen(article(study).getByRole('region', { name: `Ledger (${study.ledger.length})`, exact: true }), `the ledger of "${study.title}" does not count ${study.ledger.length} lines`)
          if (study.captures.length) {
            same(await hrefs(study, 'Captures'), study.captures.map(c => `/rooms/${WORKSHOP}?session=${encodeURIComponent(c)}`), `the captures of "${study.title}"`)
          }
          if (study.lenses.length) {
            same(await hrefs(study, 'Lenses'), study.lenses.map(ref => {
              const [whole] = ref.split('@')
              const cut = whole.indexOf('/')
              return `/rooms/${OBSERVATORY}?session=${encodeURIComponent(whole.slice(0, cut))}&lens=${encodeURIComponent(whole.slice(cut + 1))}`
            }), `the lenses of "${study.title}"`)
          }
        }
        await shot(size, `${room.id}-study`)
      })

      await check(size, `${room.name}: a capture lands in the lens workshop and a lens in the observatory, each already chosen`, async () => {
        const study = e.studies.find(s => s.captures.length && s.lenses.length)
        expect(study, 'no study here has both a capture and a lens')
        await toDepartment(room, `?study=${study.id}`)
        await article(study).getByRole('region', { name: 'Captures', exact: true }).getByRole('link').first().click()
        await lands(WORKSHOP, { session: study.captures[0] }, 'a capture did not land in the lens workshop')
        await until(async () => (await capturePicker().inputValue()) === study.captures[0], "the workshop's capture picker does not show the capture", 15000)
        await toDepartment(room, `?study=${study.id}`)
        const [whole] = study.lenses[0].split('@')
        const [session, lens] = [whole.slice(0, whole.indexOf('/')), whole.slice(whole.indexOf('/') + 1)]
        await article(study).getByRole('region', { name: 'Lenses', exact: true }).getByRole('link').first().click()
        await lands(OBSERVATORY, { session, lens }, 'a lens did not land in the observatory')
        await reads()
        await until(async () => (await lensPicker().inputValue()) === `lens:${lens}`, "the observatory's lens picker does not show the lens")
      })

      await check(size, `${room.name}: a question opens its study; a finding opens its study with its ledger line marked and in view`, async () => {
        await toDepartment(room)
        await openBoard('Open questions')
        await board('Open questions').locator('button').first().click()
        await until(() => param('study') === e.questions[0].id, () => `the first question left the address at ${where()}`)
        await seen(article(e.questions[0]), "the question's study did not open")
        if (!e.findings.length) return
        const finding = e.findings[e.findings.length - 1] // the last one: its line is the furthest down a ledger
        await openBoard('Findings proposed')
        await board('Findings proposed').locator('button').last().click()
        await until(() => param('study') === finding.study.id && param('line') === String(finding.line), () => `the finding left the address at ${where()}`)
        const line = article(finding.study).locator('li[aria-current="true"]')
        await seen(line, 'no ledger line is marked')
        expect(norm(await line.innerText()).includes(norm(finding.entry.idea)), 'the marked line is not the finding chosen')
        await until(async () => {
          const box = await line.boundingBox()
          return box && box.y >= 0 && box.y < size.height - 40
        }, 'the marked line is not in view')
        await shot(size, `${room.id}-finding`)
        // the address is the place: the same study and line after the page is loaded again
        const kept = where()
        await page.reload()
        await seen(article(finding.study).locator('li[aria-current="true"]'), 'the marked line is lost when the page is loaded again')
        expect(where() === kept, `loaded again, the address is ${where()}, not ${kept}`)
      })

      await check(size, `${room.name}: a recent result lands in the lens workshop with its capture and lens`, async () => {
        expect(e.results.length > 0, 'the department has no recent result')
        await toDepartment(room)
        await openBoard('Recent results')
        await board('Recent results').getByRole('link').first().click()
        await lands(WORKSHOP, { session: e.results[0].session, lens: e.results[0].lens }, 'a recent result did not land in the lens workshop')
        await seen(page.getByText(e.results[0].lens).first(), 'the workshop does not name the lens')
      })

      await check(size, `${room.name}: the study's link to the studies room, a note read in place, and another department's study`, async () => {
        const study = e.studies.find(s => s.findings.some(f => f.endsWith('.md'))) || e.studies[0]
        await toDepartment(room, `?study=${study.id}`)
        const note = study.findings.find(f => f.endsWith('.md'))
        if (note) {
          await article(study).getByRole('region', { name: 'Findings', exact: true }).getByRole('button', { name: 'Read' }).first().click()
          await until(() => param('note') === note, () => `reading a note left the address at ${where()}`)
          await seen(chosen().getByRole('article', { name: `The note ${note}` }), 'the note did not open')
          await chosen().getByRole('button', { name: 'Back to the study' }).click()
          await until(() => param('note') === null, 'going back kept the note in the address')
        }
        await chosen().getByRole('link', { name: 'Open it in the studies room' }).click()
        await lands(STUDIES, { study: study.id }, "the study's link did not land in the studies room")
        await seen(page.getByRole('article', { name: study.title, exact: true }), 'the studies room does not show the study')
        const foreign = studies.find(s => !('error' in s) && s.department !== (room.department || room.id))
        await toDepartment(room, `?study=${foreign.id}`)
        await seen(chosen().getByText(`"${foreign.title}" is not a study of this department`), "another department's study gets no line of its own")
        await chosen().getByRole('link', { name: 'the studies room' }).click()
        await lands(STUDIES, { study: foreign.id }, "another department's study did not land in the studies room")
      })

      await check(size, `${room.name}: its doors, the cold storage room's link, and the scientists' cards`, async () => {
        await toDepartment(room)
        same(await doorList().getByRole('link').allInnerTexts(), e.doors.map(r => r.name), 'the doors')
        expect((await boards().getByRole('list', { name: 'Doors', exact: true }).count()) === 0
          && (await boards().getByRole('region', { name: 'Doors' }).count()) === 0, 'the boards still hold a list of doors of their own')
        for (const door of e.doors) {
          await toDepartment(room)
          await doorList().getByRole('link', { name: door.name, exact: true }).click()
          await until(() => path() === `/rooms/${door.id}`, () => `the door to ${door.name} led to ${where()}`)
        }
        await toDepartment(room)
        const band = page.getByRole('region', { name: 'Working here' })
        const fold = band.getByRole('button', { name: `Working here (${e.onDuty.length})` })
        await fold.click()
        await until(async () => (await fold.getAttribute('aria-expanded')) === 'true', 'the cards did not open')
        for (const name of e.onDuty) await seen(band.getByRole('heading', { name }).or(band.getByText(name)), `the card of ${name} is not shown`)
        await shot(size, `${room.id}-cards`)
        await fold.click()
        await until(async () => (await fold.getAttribute('aria-expanded')) === 'false', 'the cards did not fold away')
        await band.getByRole('link', { name: /other scientists wait/ }).click()
        await until(() => path() === `/rooms/${STORAGE}`, () => `the cold storage room's link led to ${where()}`)
      })
    }

    // ---- The polysemy lab ----
    const up = await mudUp()
    const mud = up ? 'the MUD up, nobody logged in' : 'the MUD closed'

    await check(size, `the lab (${mud}): opens its preset from the backend, the capture locked, the lens free, the terminal folded`, async () => {
      await page.goto(`${APP}/rooms/${LAB}`)
      await at(`/rooms/${LAB}?${OWN}`, "the lab's own view did not open", 20000)
      await reads()
      expect(await capturePicker().isDisabled(), 'the capture is not locked')
      expect((await capturePicker().inputValue()) === preset.session_id, "the capture picker does not show the lab's capture")
      expect(!(await lensPicker().isDisabled()), 'the lens is locked')
      expect((await lensPicker().inputValue()) === `lens:${preset.lens}`, "the lens picker does not show the lab's lens")
      expect(await folded(), 'the terminal is not folded')
      expect(up || !/ connected/.test(await dock()), 'the dock says the MUD is connected')
      await shot(size, up ? 'lab-mud-up' : 'lab-mud-closed')
    })

    await check(size, `the lab (${mud}): every chip of the strip of layers shows its whole label`, async () => {
      await page.goto(`${APP}/rooms/${LAB}`)
      await at(`/rooms/${LAB}?${OWN}`, "the lab's own view did not open", 20000)
      await reads()
      const strip = page.getByRole('navigation', { name: 'Layers' })
      expect(await strip.getByRole('button').count() === 25, 'the strip is not 24 layers and the output')
      const cut = await strip.getByRole('button').evaluateAll(chips => chips
        .filter(chip => chip.scrollWidth > chip.clientWidth)
        .map(chip => `${chip.title} (${chip.scrollWidth} px of text in ${chip.clientWidth})`))
      expect(cut.length === 0, `cut short: ${cut.join(', ')}`)
    })

    await check(size, `the lab (${mud}): another capture's view is replaced by the lab's own; another lens of its capture is kept`, async () => {
      await page.goto(`${APP}/rooms/${LAB}?${OTHER}&color=register`)
      await at(`/rooms/${LAB}?${OWN}`, "another capture's view was not replaced", 20000)
      await reads()
      const kept = `/rooms/${LAB}?session=${preset.session_id}&lens=${SECOND}&color=register`
      await page.goto(`${APP}${kept}`)
      await reads()
      expect(where() === kept, `a view of the lab's capture was changed to ${where()}`)
      expect((await lensPicker().inputValue()) === `lens:${SECOND}`, 'the lens picker does not show the lens the address names')
    })

    await check(size, `the lab (${mud}): the lens picker changes the lens in place, and choosing none brings the lab's own back`, async () => {
      await page.goto(`${APP}/rooms/${LAB}`)
      await at(`/rooms/${LAB}?${OWN}`, "the lab's own view did not open", 20000)
      await reads()
      await lensPicker().selectOption(`lens:${SECOND}`)
      await until(() => path() === `/rooms/${LAB}` && param('lens') === SECOND, () => `choosing a lens left the address at ${where()}`)
      await reads()
      await lensPicker().selectOption('')
      await until(() => path() === `/rooms/${LAB}` && param('lens') === preset.lens, () => `choosing no lens left the address at ${where()}`)
      await reads()
    })

    await check(size, `the lab (${mud}): a show of its capture stays in the lab; of another capture, or naming the observatory, it opens there`, async () => {
      await page.goto(`${APP}/rooms/${LAB}`)
      await at(`/rooms/${LAB}?${OWN}`, "the lab's own view did not open", 20000)
      await reads()
      await show({ session: preset.session_id, lens: SECOND, color: 'register' })
      await at(`/rooms/${LAB}?session=${preset.session_id}&lens=${SECOND}&color=register`, "a show of the lab's capture did not stay in the lab")
      await reads()
      await shot(size, up ? 'lab-shown-mud-up' : 'lab-shown-mud-closed')
      await show({ session: preset.session_id, lens: preset.lens, workspace: 'observatory' })
      await at(`/rooms/${OBSERVATORY}?${OWN}`, 'a show naming the observatory did not open there')
      await reads()
      expect(!(await capturePicker().isDisabled()), 'the capture is locked in the observatory')
      await page.goto(`${APP}/rooms/${LAB}`)
      await at(`/rooms/${LAB}?${OWN}`, "the lab's own view did not open", 20000)
      await show({ session: 'session_673360a5', lens: 'framing-k4-auto-levels' })
      await at(`/rooms/${OBSERVATORY}?${OTHER}`, 'a show of another capture did not open in the observatory')
      await reads()
    })

    await check(size, `the lab (${mud}): the door from linguistics opens the lab's own view and folds the terminal`, async () => {
      const home = departments.find(r => (r.department || r.id) === layout.rooms.find(l => l.id === LAB).department)
      await toDepartment(home)
      await doorList().getByRole('link', { name: 'Polysemy lab', exact: true }).click()
      await at(`/rooms/${LAB}?${OWN}`, "the door did not open the lab's own view", 20000)
      await reads()
      expect(await folded(), 'opened by a link, the lab did not fold the terminal')
    })

    // ---- As a guest in the MUD ----
    if (!up) {
      results.push(`${size.name} | the lab, walked into as a guest in the MUD | not run: the MUD is closed`)
      continue
    }

    await check(size, 'guest: a visitor connects in the entrance hall and walks to linguistics, the app following into rooms that have pages', async () => {
      await page.goto(`${APP}/rooms/${layout.entrance}`)
      await until(async () => / connected/.test(await dock()), 'the terminal did not connect', 15000)
      if (await folded()) await page.getByText('MUD terminal').click()
      await welcomed()
      await type('connect guest')
      // let in is read from the dock's line, which names the room once a character stands in it: the
      // hall's look is longer than the folded terminal shows, so the MUD's own line scrolls out of it
      await until(async () => (await dock()).includes('· Entrance hall '), 'the visitor was not let in: the dock does not name the entrance hall', 12000)
      await type('central corridor')
      await inRoom('Central corridor')
      expect(path() === `/rooms/${layout.entrance}`, `in a corridor the app went to ${where()}`)
      await type('department corridor')
      await inRoom('Department corridor')
      await type('linguistics')
      await inRoom('Linguistics')
      await until(() => path() === '/rooms/linguistics', () => `in linguistics the app is at ${where()}`)
      await seen(boards(), "the department's boards did not come")
    })

    await check(size, "guest: walking into the lab opens the lab's page on its own view, the terminal left as it is, both pickers locked for a visitor", async () => {
      await type('polysemy lab')
      await inRoom('Polysemy lab')
      await at(`/rooms/${LAB}?${OWN}`, "walking in did not open the lab's own view", 20000)
      await reads()
      expect(!(await folded()), 'walked into through the terminal, the lab folded it')
      expect(await capturePicker().isDisabled(), 'the capture is not locked')
      expect(await lensPicker().isDisabled(), "a visitor's lens picker is free")
      await shot(size, 'lab-guest')
    })

    await check(size, 'guest: lens names the saved lens; lens list lists the capture\'s lenses', async () => {
      await type('lens')
      await answered('lens', new RegExp(`This lab shows ${preset.lens} *of *${preset.session_id}`), 'the lab does not name its saved lens')
      await type('lens list')
      const names = (await lensesOf(preset.session_id)).map(l => l.name)
      await until(async () => {
        const text = await terminal()
        return names.filter(name => text.includes(name)).length >= 3
      }, "the terminal does not list the capture's lenses", 10000)
    })

    await check(size, "guest: lens show opens another lens, and a legacy schema, on the lab's page", async () => {
      await type(`lens show ${SECOND}`)
      await answered(`lens show ${SECOND}`, new RegExp(`Opening ${SECOND}`), 'the MUD did not say it opens the lens')
      await at(`/rooms/${LAB}?session=${preset.session_id}&lens=${SECOND}`, "lens show did not stay on the lab's page")
      await reads()
      await shot(size, 'lab-guest-lens-show')
      const legacy = (await lensesOf(preset.session_id)).find(l => l.legacy).name
      await type(`lens show ${legacy}`)
      await lands(LAB, { session: preset.session_id, lens: legacy, legacy: '1' }, "lens show of the legacy schema did not stay on the lab's page")
      await reads()
    })

    await check(size, 'guest: a visitor cannot build a lens, and an unknown lens is refused in words', async () => {
      const before = where()
      await type('lens build k=4')
      await answered('lens build k=4', /Only researchers can build lenses/, 'a visitor was not told only researchers build')
      await type('lens show no-such-lens')
      await answered('lens show no-such-lens', /No lens 'no-such-lens' here/, 'an unknown lens got no answer')
      expect(where() === before, `the address moved to ${where()}`)
    })

    await check(size, "guest: walking out to linguistics leaves the lab, and walking back in opens it again on its own capture, with the lens last shown there", async () => {
      const shown = param('lens') // a view of the lab's own capture is the lab's to keep (keepsView)
      await type('linguistics')
      await inRoom('Linguistics')
      await until(() => path() === '/rooms/linguistics', () => `after walking out the app is at ${where()}`)
      await type('polysemy lab')
      await inRoom('Polysemy lab')
      await until(() => path() === `/rooms/${LAB}` && param('session') === preset.session_id && param('lens') === shown,
        () => `walking back in left the address at ${where()}, not on ${shown}`, 15000)
      await until(async () => (await page.locator('canvas').count()) >= 2, 'the lab drew no charts', 20000)
      expect(await capturePicker().isDisabled(), 'the capture is not locked')
    })

    // Last, since it takes the page out of the lab: a mass-mean axis has no nodes for the lab's page
    // to read, so the MUD names the lens workshop for it. The page has then chosen a room, so the
    // character goes there and the terminal folds, as for any room chosen in the app. The line needs
    // such an axis on the lab's capture
    const AXIS_LINE = 'guest: lens show of a mass-mean axis, which has no nodes to read, opens the lens workshop on it, the character following'
    const axis = (await lensesOf(preset.session_id)).find(l => l.kind === 'mass_mean' && !l.legacy)
    if (!axis) {
      if (!ONLY || ONLY.test(AXIS_LINE)) results.push(`${size.name} | ${AXIS_LINE} | not run: the lab's capture holds no mass-mean axis`)
    } else {
      await check(size, AXIS_LINE, async () => {
        await type(`lens show ${axis.name}`)
        await lands(WORKSHOP, { session: preset.session_id, lens: axis.name }, 'lens show of an axis did not open the lens workshop')
        await seen(page.getByRole('region', { name: `The lens ${axis.name}`, exact: true }), 'the axis is not on the workshop\'s bench')
        const name = layout.rooms.find(r => r.id === WORKSHOP).name
        await until(async () => (await dock()).includes(`· ${name} `), () => `the character did not follow the page to the ${name.toLowerCase()}`, 12000)
        await shot(size, 'lab-guest-axis-in-workshop')
      })
    }
  }

  return { results, refused: [...new Set(refused)].sort(), errors: real([...new Set(errors)]).slice(0, 12) }
}
