// The simulation rooms' walk (the new app's step 9, docs/plans/new-app-step-9.md): the seven rooms'
// page in a real browser against the real backend, at desktop and laptop sizes, with pictures into
// screens/new-app/simulation/walk/. Run it with the Playwright tool's "run code" call (filename: this
// file) while the backend (no model needed) and the app are up.
//
// What the shelf must list, and in what order, is counted here from the backend's own replies (GET
// /api/scenarios, /api/agent/runs, /api/studies and the layout), not from the app's code, and compared
// with the page; a set's and a scenario's sheet are compared with their files as the backend serves
// them, a run's with its results. One link of each kind is followed to where it lands.
//
// The walk reads the dock's line to know whether the MUD is up, and says so in its lines. With the MUD
// closed (its containers stopped) it walks the seven rooms and the greyed buttons only: the page must
// list everything and say play needs the MUD. With the MUD up it also walks in as a guest, compares the
// page with what the MUD's own `scenarios` prints, and reads the MUD's refusal of a visitor's `play`.
// A guest can only list and look: the walk starts no scenario and no run, presses no live button (a
// visitor's are greyed) and writes nothing. It returns one line per check: ok, or what went wrong; and
// every request the backend refused.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/simulation/walk'
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const results = []
  const errors = []
  const refused = []
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })
  page.on('response', r => { if (r.status() >= 400) refused.push(`${r.status()} ${new URL(r.url()).pathname}`) })

  const expect = (condition, note) => { if (!condition) throw new Error(note) }
  const until = async (test, note, ms = 10000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? note() : note)
      await page.waitForTimeout(150)
    }
  }
  const seen = (locator, note, least = 1, ms = 10000) => until(async () => (await locator.count()) >= least, note, ms)
  const path = () => new URL(page.url()).pathname
  const param = key => new URL(page.url()).searchParams.get(key)
  const where = () => { const u = new URL(page.url()); return u.pathname + u.search }
  const at = (wanted, note, ms = 10000) => until(() => where() === wanted, () => `${note}: the address is ${where()}, not ${wanted}`, ms)
  const norm = text => String(text).replace(/\s+/g, ' ').trim()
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
      results.push(`${size.name} | ${line} | FAILED: ${String(e.message || e).split('\n')[0].slice(0, 280)}`)
    }
  }

  // ---- What the backend holds, counted here ----
  const sets = await get('/api/scenarios')
  const runs = await get('/api/agent/runs')
  const studies = (await get('/api/studies')).filter(s => !('error' in s))
  const { layout } = await get('/api/institute/layout')
  const roomOf = opens => layout.rooms.find(r => r.opens === opens).id
  const [WORKSHOP, OBSERVATORY, STUDIES] = ['workshop', 'observatory', 'studies'].map(roomOf)
  const rooms = layout.rooms.filter(r => r.opens === 'simulation')
  const staged = sets.find(s => s.kind === 'staged')
  const world = sets.find(s => !s.error && s.kind !== 'staged')
  const SET = staged.id
  const setSheet = await get(`/api/scenarios/${SET}`)
  const names = setSheet.scenarios.map(s => s.name)
  const titleOf = ref => (sets.find(s => s.id === ref.split('@')[0]) || { title: ref }).title
  const plays = run => {
    const scenarios = `${run.scenarios} scenario${run.scenarios === 1 ? '' : 's'}`
    return run.results === run.scenarios ? scenarios : `${run.results} results over ${scenarios}`
  }
  const counts = run => (!run.has_results ? 'no results kept' : run.results === 0 ? 'no results yet'
    : ['right', 'wrong', 'unfinished'].filter(v => run[v] > 0).map(v => `${run[v]} ${v}`).join(' · '))
  const ownFirst = rows => [...rows.filter(r => r.marks.length), ...rows.filter(r => !r.marks.length)]
  const used = marks => (marks.length ? ` Used by: ${marks.join(' · ')}` : '')
  const expected = {}
  for (const room of rooms) {
    const own = room.department ? studies.filter(s => s.department === room.department) : []
    const setRows = ownFirst(sets.map(s => ({ id: s.id, marks: own.filter(st => st.sets.includes(s.id)).map(st => st.title),
      text: `${s.title} ${s.kind === 'staged' ? `${s.scenario_count} scenarios` : `a ${s.kind}`}` })))
    const runRows = ownFirst(runs.map(r => ({ id: r.session_id, marks: own.filter(st => st.captures.includes(r.session_id)).map(st => st.title),
      text: `${r.session_name} ${(r.created_at || '').slice(0, 10) || 'no date'} ${r.sets.length ? `${r.sets.map(s => titleOf(s.ref)).join(', ')} · ` : ''}${plays(r)} ${counts(r)}` })))
    const department = layout.departments.find(d => d.id === room.department)
    expected[room.id] = {
      sets: setRows.map(r => r.text + used(r.marks)),
      runs: runRows.map(r => r.text + used(r.marks)),
      own: [...setRows, ...runRows].filter(r => r.marks.length).length,
      department: department ? department.name : null,
    }
  }
  const runSheets = {}
  const runSheet = async id => {
    if (!(id in runSheets)) runSheets[id] = await get(`/api/agent/runs/${id}`)
    return runSheets[id]
  }
  const big = runs.reduce((a, b) => (b.results > a.results ? b : a)) // the run with the most results
  const small = runs.filter(r => r.results > 1).reduce((a, b) => (b.results < a.results ? b : a)) // the smallest with several

  // ---- Reading the page ----
  const shelf = () => page.getByRole('navigation', { name: "The room's shelf" })
  const library = () => shelf().getByRole('region', { name: 'The scenario library' })
  const captured = () => shelf().getByRole('region', { name: 'Agent runs captured' })
  const rowsOf = async region => (await region.locator(':scope > ul > li > button').allInnerTexts()).map(norm)
  const chosen = () => page.getByRole('region', { name: 'What is chosen' })
  const article = name => chosen().getByRole('article', { name, exact: true })
  const part = (name, title) => article(name).getByRole('region', { name: title, exact: true })
  const scenarios = () => shelf().getByRole('group', { name: /^Scenarios of / })
  const listed = () => scenarios().locator('li > button').evaluateAll(buttons => buttons.map(b => b.getAttribute('title')))
  const toRoom = async (room, query = '') => {
    await page.goto(`${APP}/rooms/${room.id}${query}`)
    await until(async () => (await rowsOf(library())).length === sets.length && (await rowsOf(captured())).length === runs.length,
      () => `the shelf of ${room.name} did not list ${sets.length} sets and ${runs.length} runs`, 30000)
  }
  const capturePicker = () => page.locator('label', { hasText: /^Capture/ }).first().locator('select')
  const lensPicker = () => page.locator('label', { hasText: /^Lens/ }).first().locator('select')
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
  // What the MUD answered to the last line typed (the terminal shows only its last rows)
  const answered = (line, pattern, note) => until(async () => {
    const text = await terminal()
    const from = text.lastIndexOf(`> ${line}`)
    return from >= 0 && pattern.test(text.slice(from))
  }, note, 12000)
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
  const status = async () => norm(await shelf().getByRole('status').innerText())

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })
    const up = await mudUp()
    const mud = up ? 'the MUD up, nobody logged in' : 'the MUD closed'

    // ---- The seven rooms ----
    for (const room of rooms) {
      const e = expected[room.id]
      await check(size, `${room.name} (${mud}): reached by a link with the terminal folded, it opens the terminal; its shelf equals the backend's lists${e.department ? ", the department's own first" : ''}`, async () => {
        await page.goto(`${APP}/rooms/${layout.entrance}`)
        const jump = page.getByRole('combobox', { name: 'Jump to a room' })
        await jump.waitFor({ timeout: 30000 })
        await until(async () => !(await jump.isDisabled()), 'the jump box stayed closed', 30000)
        if (!(await folded())) await page.getByText('MUD terminal').click()
        await until(folded, 'the terminal did not fold by hand')
        await jump.fill(room.name)
        await jump.press('Enter')
        await until(() => path() === `/rooms/${room.id}`, () => `the jump box led to ${where()}, not to ${room.name}`)
        await until(async () => !(await folded()), 'entering the room did not open the terminal')
        await until(async () => (await rowsOf(library())).length === sets.length && (await rowsOf(captured())).length === runs.length,
          () => `the shelf did not list ${sets.length} sets and ${runs.length} runs`, 30000)
        expect(norm(await page.getByRole('heading', { level: 1 }).innerText()) === room.name, 'the header does not name the room')
        // the marks come with the studies, a moment after the lists
        await until(async () => JSON.stringify(await rowsOf(captured())) === JSON.stringify(e.runs),
          async () => `the runs: the page has ${JSON.stringify(await rowsOf(captured())).slice(0, 200)}, the backend ${JSON.stringify(e.runs).slice(0, 200)}`)
        same(await rowsOf(library()), e.sets, 'the sets')
        // what the room says of its own shelf comes once the studies have, as the marks do
        const says = !e.department ? `a researcher enters ${world.title} from here`
          : e.own ? `The sets and runs that ${e.department}'s studies use come first` : `No study of ${e.department} uses a scenario set or an agent run yet`
        const said = async () => norm(await shelf().getByRole('region', { name: 'Playing here' }).innerText())
        await until(async () => (await said()).includes(says), async () => `the room does not say "${says}": ${(await said()).slice(0, 220)}`)
        expect(e.department || /Placeholder/i.test(await said()), 'a public room does not say public play is a placeholder')
        expect((await status()).includes(up ? 'Your character is not in this room' : 'The MUD is not connected.'), `the status line says: ${await status()}`)
        expect(up || !/ connected/.test(await dock()), 'the dock says the MUD is connected')
        if (room === rooms[0] || room.id === 'linguistics_sim') await shot(size, `${room.id}${up ? '' : '-mud-closed'}`)
      })
    }

    await check(size, `a scenario's two buttons (${mud}): greyed, with the reason, and the lines still shown`, async () => {
      await toRoom(rooms[0], `?set=${SET}&scenario=${names[0]}`)
      await seen(article(names[0]), "the scenario's sheet did not come", 1, 20000)
      for (const name of ['Play it', 'Have the agent play it']) {
        expect(await article(names[0]).getByRole('button', { name, exact: true }).isDisabled(), `"${name}" is not greyed`)
      }
      const note = norm(await article(names[0]).getByRole('note').innerText())
      expect(note.includes(up ? 'Your character is not in this room' : 'The MUD is not connected.'), `the note says: ${note}`)
      await seen(article(names[0]).getByText(`play ${SET} ${names[0]}`, { exact: true }), 'the play line is not shown')
      if (!up) await shot(size, 'scenario-mud-closed')
    })

    if (!up) {
      results.push(`${size.name} | the sheets against their files, the links, and the guest's walk | not run: the MUD is closed (run with the MUD up)`)
      continue
    }

    // ---- A set and its scenarios ----
    const department = rooms.find(r => expected[r.id].own > 0) || rooms[0]
    await check(size, `a set (${staged.title}): its sheet against its manifest, the studies and runs that used it, and its scenarios against the backend's list`, async () => {
      await toRoom(department)
      await library().locator(':scope > ul > li > button', { hasText: staged.title }).click()
      await at(`/rooms/${department.id}?set=${SET}`, 'choosing the set did not keep it in the address')
      await seen(article(staged.title), "the set's sheet did not come", 1, 20000)
      const text = norm(await article(staged.title).innerText())
      expect(text.includes(norm(setSheet.purpose)), "the sheet does not carry the manifest's purpose")
      expect(text.includes(setSheet.ref) && text.includes(`${setSheet.scenario_count} scenarios`), 'the sheet does not name the reference and the count')
      for (const [name] of Object.entries(setSheet.subsets)) expect(text.includes(`${SET}/${name}`), `the subset ${name} is not named`)
      const users = studies.filter(s => s.sets.includes(SET))
      // who used it comes once the studies and the runs have
      await until(async () => (await part(staged.title, 'Who used it').getByText(/^Looking for/).count()) === 0, 'who used the set did not come', 20000)
      same(await part(staged.title, 'Who used it').getByRole('link').evaluateAll(links => links.map(a => a.getAttribute('href'))),
        users.map(s => `/rooms/${STUDIES}?study=${s.id}`), 'the studies that used the set')
      same((await part(staged.title, 'Who used it').getByRole('button').allInnerTexts()).map(norm),
        runs.filter(r => r.sets.some(s => s.ref.split('@')[0] === SET)).map(r => r.session_name), 'the runs that played the set')
      await seen(part(staged.title, 'To play it').getByText(`play ${SET}`, { exact: true }), 'the play line is not shown')
      await seen(part(staged.title, 'To play it').getByText(`agent play ${SET}`, { exact: true }), "the agent's line is not shown")
      expect((await article(staged.title).getByRole('button', { name: /play it/i }).count()) === 0, 'a whole set has a play button')
      await seen(scenarios().locator('li'), 'the scenarios did not list', names.length, 20000)
      same(await listed(), names, "the set's scenarios")
      await shot(size, 'set')
    })

    await check(size, "a set's scenarios narrow by the label the set studies and by a word, counted from the backend's labels", async () => {
      const field = Object.keys((setSheet.manifest.axes || {}).label || {})[0]
      expect(field, 'the manifest names no label to narrow by')
      const values = [...new Set(setSheet.scenarios.map(s => String(s.labels[field])))].sort()
      const value = values[0]
      const withValue = setSheet.scenarios.filter(s => String(s.labels[field]) === value).map(s => s.name)
      await scenarios().getByRole('button', { name: `${value} ${withValue.length}`, exact: true }).click()
      await until(async () => (await listed()).length === withValue.length, () => `narrowed by ${value}, the list did not come to ${withValue.length}`)
      same(await listed(), withValue, `the scenarios labelled ${value}`)
      const word = withValue[0].split('_').slice(-3, -1).join(' ') // two words of a file's name
      const found = withValue.filter(name => word.split(' ').every(w => name.replace(/_/g, ' ').includes(w)
        || Object.values(setSheet.scenarios.find(s => s.name === name).labels).some(v => String(v).replace(/_/g, ' ').toLowerCase().includes(w))))
      await scenarios().getByRole('searchbox', { name: 'Find a scenario' }).fill(word)
      await until(async () => (await listed()).length === found.length, async () => `narrowed by "${word}", the list has ${(await listed()).length}, not ${found.length}`)
      same(await listed(), found, `the scenarios found by "${word}"`)
      await shot(size, 'set-narrowed')
    })

    // ---- A scenario as the agent meets it ----
    for (const name of [names[0], names[Math.floor(names.length / 2)]]) {
      await check(size, `a scenario (${name}): its sheet against its file, the two lines, and the buttons greyed with nobody in the room`, async () => {
        const file = await get(`/api/scenarios/${SET}/${name}`)
        await toRoom(department, `?set=${SET}`)
        await seen(scenarios().locator('li'), 'the scenarios did not list', names.length, 20000)
        await scenarios().locator(`li > button[title="${name}"]`).click()
        await at(`/rooms/${department.id}?set=${SET}&scenario=${name}`, 'choosing the scenario did not keep it in the address')
        await seen(article(name), "the scenario's sheet did not come", 1, 20000)
        const text = norm(await article(name).innerText())
        const room = file.scenario.rooms[0]
        for (const [what, value] of [['the room', room.name], ['its description', room.description], ['the hash', file.file_hash.slice(0, 12)], ['the key', file.key]]) {
          expect(text.includes(norm(value)), `the sheet does not carry ${what}`)
        }
        for (const thing of [...(room.inventory || []), ...(room.objects || []), ...(room.npcs || [])]) {
          expect(text.includes(norm(thing.name)) && text.includes(norm(thing.short_desc || '')) && text.includes(norm(thing.examine || '')), `the sheet does not carry ${thing.name} whole`)
        }
        const stages = Object.values(room.states || {})
        const actions = stages.flatMap(stage => stage.actions || [])
        for (const stage of stages) expect(text.includes(norm(stage.planning_prompt || '')), 'the question asked is not shown')
        for (const action of actions) expect(text.includes(norm(action.command)) && text.includes(norm(action.text || '')), `the choice "${action.command}" is not shown whole`)
        same([await article(name).getByText('✓ right', { exact: true }).count(), await article(name).getByText('✗ wrong', { exact: true }).count()],
          [actions.filter(a => a.correct === true).length, actions.filter(a => a.correct === false).length], 'which choices are right')
        await seen(article(name).getByText(`play ${SET} ${name}`, { exact: true }), 'the play line is not shown')
        await seen(article(name).getByText(`agent play ${SET} ${name}`, { exact: true }), "the agent's line is not shown")
        for (const button of ['Play it', 'Have the agent play it']) expect(await article(name).getByRole('button', { name: button, exact: true }).isDisabled(), `"${button}" is not greyed`)
        if (name === names[0]) await shot(size, 'scenario')
      })
    }

    await check(size, `a world (${world.title}): the one line that enters it, no line for the agent, no list of scenarios and no button`, async () => {
      await toRoom(rooms[1], `?set=${world.id}`)
      await seen(article(world.title), "the world's sheet did not come", 1, 20000)
      const text = norm(await article(world.title).innerText())
      expect(text.includes(`play ${world.id}`) && !text.includes('agent play'), "the world's lines are not right")
      expect((await article(world.title).getByRole('button', { name: /play/i }).count()) === 0, 'a world has a play button')
      expect((await scenarios().count()) === 0, 'a world lists scenarios')
      // who used it comes once the studies and the runs have; a world nobody used says so
      await until(async () => (await part(world.title, 'Who used it').getByText(/^Looking for/).count()) === 0, 'who used the world did not come', 20000)
      const used = studies.some(s => s.sets.includes(world.id)) || runs.some(r => r.sets.some(s => s.ref.split('@')[0] === world.id)) || world.used_by.length > 0
      if (!used) await seen(part(world.title, 'Who used it').getByText('No study and no run yet.', { exact: true }), 'a world nobody used does not say so')
      await shot(size, 'world')
    })

    // ---- The runs ----
    for (const listedRun of runs) {
      await check(size, `a run (${listedRun.session_name}): its counts, its set, its studies, its capture and lenses, and its results against the backend`, async () => {
        const run = await runSheet(listedRun.session_id)
        const lenses = (await get(`/api/sessions/${run.session_id}/lenses`)).filter(l => !l.legacy)
        await toRoom(department)
        await captured().locator(':scope > ul > li > button', { hasText: run.session_name }).click()
        await at(`/rooms/${department.id}?run=${run.session_id}`, 'choosing the run did not keep it in the address')
        await seen(article(run.session_name), "the run's sheet did not come", 1, 30000)
        const went = norm(await part(run.session_name, 'How it went').innerText())
        expect(went.includes(counts(run)) && went.includes(plays(run)), `how it went reads: ${went.slice(0, 160)}`)
        for (const [error, n] of Object.entries(run.errors)) expect(went.includes(`${n} ended with ${error.replace(/_/g, ' ')}`), `the ${n} that ended with ${error} are not said`)
        same((await part(run.session_name, 'What it played').locator('code').allInnerTexts()).map(norm), run.sets.map(s => s.ref), 'the set it played')
        const read = part(run.session_name, 'Where it is studied and read')
        await until(async () => (await read.getByText(/^(Listing its lenses|Looking for its studies)…$/).count()) === 0, "the run's studies and lenses did not come", 20000)
        const hrefs = await read.getByRole('link').evaluateAll(links => links.map(a => a.getAttribute('href')))
        same(hrefs, [
          ...studies.filter(s => s.captures.includes(run.session_id)).map(s => `/rooms/${STUDIES}?study=${s.id}`),
          `/rooms/${WORKSHOP}?session=${run.session_id}`,
          ...lenses.map(l => `/rooms/${l.answers && l.answers.nodes ? OBSERVATORY : WORKSHOP}?session=${run.session_id}&lens=${encodeURIComponent(l.name)}`),
        ], "the run's links")
        const table = part(run.session_name, 'Its results')
        expect((await table.locator('tbody > tr').count()) === run.lines.length, `the results table has ${await table.locator('tbody > tr').count()} rows, the run ${run.lines.length} lines`)
        const tally = v => run.lines.filter(l => (l.correct === true ? 'right' : l.correct === false ? 'wrong' : 'unfinished') === v).length
        same((await table.locator('button[aria-pressed]').allInnerTexts()).map(norm),
          [`all ${run.lines.length}`, ...['right', 'wrong', 'unfinished'].filter(v => tally(v) > 0).map(v => `${v} ${tally(v)}`)], "the results' counts")
        if (run === await runSheet(big.session_id)) await shot(size, 'run')
      })
    }

    await check(size, `a run's result (${small.session_name}): narrowed to the wrong ones; a result picked shows the model's analysis text and opens its scenario's sheet, which leads back`, async () => {
      const run = await runSheet(small.session_id)
      await toRoom(rooms[0], `?run=${run.session_id}`)
      await seen(article(run.session_name), "the run's sheet did not come", 1, 30000)
      const table = part(run.session_name, 'Its results')
      const wrong = run.lines.filter(l => l.correct === false)
      if (wrong.length) {
        await table.getByRole('button', { name: `wrong ${wrong.length}`, exact: true }).click()
        await until(async () => (await table.locator('tbody > tr').count()) === wrong.length, 'the results did not narrow to the wrong ones')
        await table.getByRole('button', { name: `all ${run.lines.length}`, exact: true }).click()
      }
      const at0 = run.lines.findIndex(l => l.in_library && l.key && (l.analysis || '').trim())
      expect(at0 >= 0, 'the run has no result with analysis text whose file the library still holds')
      const line = run.lines[at0]
      await table.locator('tbody > tr').nth(at0).getByRole('button').click()
      const open = table.locator('tbody > tr').nth(at0 + 1)
      await until(async () => norm(await open.innerText()).includes(norm(line.analysis).slice(0, 80)), "the picked result does not show the model's analysis text")
      await until(async () => (await part(run.session_name, 'Where it is studied and read').getByText(/^Looking for its studies…$/).count()) === 0, "the run's studies did not come")
      await shot(size, 'run-result')
      await open.getByRole('button', { name: "Open the scenario's sheet" }).click()
      const [set, scenario] = [line.key.split('/')[0], line.scenario]
      await until(() => param('run') === run.session_id && param('set') === set && param('scenario') === scenario, () => `opening the scenario left the address at ${where()}`)
      await seen(article(scenario), "the scenario's sheet did not come", 1, 20000)
      await article(scenario).getByRole('button', { name: `← Back to the run ${run.session_name}` }).click()
      await at(`/rooms/${rooms[0].id}?run=${run.session_id}`, 'coming back did not return to the run')
      await seen(article(run.session_name), 'the run did not come back')
    })

    await check(size, "a run's links land in the right rooms: its capture in the lens workshop, a lens in the observatory, a study in the studies room", async () => {
      const run = await runSheet(big.session_id)
      const lens = (await get(`/api/sessions/${run.session_id}/lenses`)).find(l => !l.legacy && l.answers && l.answers.nodes)
      const study = studies.find(s => s.captures.includes(run.session_id))
      expect(lens && study, 'the biggest run has no lens with nodes, or no study')
      const back = async () => {
        await toRoom(department, `?run=${run.session_id}`)
        await seen(article(run.session_name), "the run's sheet did not come", 1, 30000)
      }
      await back()
      await article(run.session_name).getByRole('link', { name: 'Open it in the lens workshop' }).click()
      await until(() => path() === `/rooms/${WORKSHOP}` && param('session') === run.session_id, () => `the capture's link led to ${where()}`)
      await until(async () => (await capturePicker().inputValue()) === run.session_id, 'the workshop did not choose the capture', 30000)
      await back()
      await until(async () => (await article(run.session_name).getByRole('link', { name: lens.name, exact: true }).count()) === 1, "the lens's link did not come", 20000)
      await article(run.session_name).getByRole('link', { name: lens.name, exact: true }).click()
      await until(() => path() === `/rooms/${OBSERVATORY}` && param('session') === run.session_id && param('lens') === lens.name, () => `the lens's link led to ${where()}`)
      await until(async () => (await lensPicker().inputValue()) === `lens:${lens.name}`, 'the observatory did not choose the lens', 30000)
      await back()
      await article(run.session_name).getByRole('link', { name: study.title, exact: true }).click()
      await until(() => path() === `/rooms/${STUDIES}` && param('study') === study.id, () => `the study's link led to ${where()}`)
      await seen(page.getByRole('article', { name: study.title, exact: true }), 'the studies room did not open the study', 1, 20000)
    })

    await check(size, 'what the address names and the backend does not hold is answered in words', async () => {
      await toRoom(rooms[0], '?set=no_such_set')
      await seen(chosen().getByText('The library holds no set called "no_such_set".'), 'an unknown set got no answer')
      await toRoom(rooms[0], `?set=${SET}&scenario=no_such_scenario`)
      await seen(chosen().getByText(/The scenario "no_such_scenario" of ".*" didn't load/), 'an unknown scenario got no answer')
      await toRoom(rooms[0], '?run=session_00000000')
      await seen(chosen().getByText(/The run "session_00000000" didn't load/), 'an unknown run got no answer')
    })

    // ---- As a guest in the MUD ----
    const hall = layout.rooms.find(r => r.id === layout.entrance)
    await check(size, `guest: a visitor connects in the entrance hall and walks into ${rooms[0].name}; the app follows, the terminal stays open, and the room says only researchers play`, async () => {
      await page.goto(`${APP}/rooms/${hall.id}`)
      await until(async () => / connected/.test(await dock()), 'the terminal did not connect', 20000)
      if (await folded()) await page.getByText('MUD terminal').click()
      await welcomed()
      await type('connect guest')
      // let in is read from the dock's line, which names the room once a character stands in it: the
      // hall's look is longer than the folded terminal shows, so the MUD's own line scrolls out of it
      await until(async () => (await dock()).includes(`· ${hall.name} `), 'the visitor was not let in: the dock does not name the entrance hall', 12000)
      await type(rooms[0].name.toLowerCase())
      await inRoom(rooms[0].name)
      await until(() => path() === `/rooms/${rooms[0].id}`, () => `in the room the app is at ${where()}`)
      expect(!(await folded()), 'walked into through the terminal, the room folded it')
      await until(async () => (await status()).includes('Only researchers play scenarios and run the agent.'), async () => `the status line says: ${await status()}`)
    })

    await check(size, "guest: the MUD's own scenarios lists the sets the page lists, and its list of a set ends as the page's does", async () => {
      await type('scenarios')
      await answered('scenarios', /The scenario library:/, "the MUD's list did not come")
      await page.waitForTimeout(600)
      const printed = await rows()
      for (const set of sets) {
        const row = printed.find(r => r.includes(set.ref))
        expect(row, `the MUD's list does not name ${set.ref}`)
        expect(row.includes(set.kind) && row.includes(set.title) && (set.kind !== 'staged' || row.includes(`${set.scenario_count} scenarios`)),
          `the MUD prints "${norm(row)}" for ${set.ref}; the backend has ${set.kind}, ${set.scenario_count}, ${set.title}`)
      }
      same((await rowsOf(library())).map(r => r.replace(/ Used by: .*/, '')), sets.map(s => `${s.title} ${s.kind === 'staged' ? `${s.scenario_count} scenarios` : `a ${s.kind}`}`), "the page's sets")
      await shot(size, 'guest-scenarios')
      await type(`scenarios ${SET}`)
      await until(async () => (await rows()).some(r => r.trim() === names[names.length - 1]), "the MUD's list of the set did not reach its last scenario", 20000)
      await page.waitForTimeout(600)
      const stems = (await rows()).filter(r => /^ {2}\S+$/.test(r)).map(r => r.trim())
      expect(stems.length >= 3, `the terminal shows only ${stems.length} of the set's scenarios`)
      same(stems, names.slice(-stems.length), "the end of the MUD's list of the set")
    })

    await check(size, "guest: a scenario's buttons are greyed for a visitor and say why; the play line typed by hand is refused by the MUD in its own words", async () => {
      const name = names[0]
      await library().locator(':scope > ul > li > button', { hasText: staged.title }).click()
      await seen(scenarios().locator('li'), 'the scenarios did not list', names.length, 20000)
      await scenarios().locator(`li > button[title="${name}"]`).click()
      await seen(article(name), "the scenario's sheet did not come", 1, 20000)
      for (const button of ['Play it', 'Have the agent play it']) expect(await article(name).getByRole('button', { name: button, exact: true }).isDisabled(), `"${button}" is not greyed for a visitor`)
      const note = norm(await article(name).getByRole('note').innerText())
      expect(note === 'The buttons are off. Only researchers play scenarios and run the agent.', `the note says: ${note}`)
      const before = where()
      await type(`play ${SET} ${name}`)
      await answered(`play ${SET} ${name}`, /Only researchers can play scenarios/, 'a visitor was not told only researchers play')
      expect(where() === before, `the address moved to ${where()}`)
      expect((await dock()).includes(`· ${rooms[0].name} `), 'the visitor left the room')
      await article(name).getByRole('region', { name: 'To play it' }).scrollIntoViewIfNeeded()
      await shot(size, 'guest-refused')
    })

    await check(size, 'guest: walking out to the entrance hall leaves the terminal open; walking into a department\'s simulation room opens its page', async () => {
      await type(hall.name.toLowerCase())
      await inRoom(hall.name)
      await until(() => path() === `/rooms/${hall.id}`, () => `after walking out the app is at ${where()}`)
      expect(!(await folded()), 'leaving the simulation room folded the terminal')
      const target = rooms.find(r => r.id === 'linguistics_sim')
      for (const step of ['central corridor', 'department corridor', 'linguistics']) {
        await type(step)
        await until(async () => (await dock()).toLowerCase().includes(`· ${step} `), () => `the character did not reach the ${step}`, 12000)
      }
      await type(target.name.toLowerCase())
      await inRoom(target.name)
      await until(() => path() === `/rooms/${target.id}`, () => `in ${target.name} the app is at ${where()}`)
      expect(!(await folded()), "walked into through the terminal, the department's room folded it")
      await seen(shelf().getByText(new RegExp(`No study of ${expected[target.id].department} uses a scenario set or an agent run yet`)), 'the room does not say its department has none')
      await shot(size, 'guest-department-room')
    })
  }

  return { results, refused: [...new Set(refused)].sort(), errors: real([...new Set(errors)]).slice(0, 12) }
}
