// The descriptions' walk (the new app's step 11, docs/plans/new-app-step-11.md): a visitor walks
// through every room of the institute in the app's own terminal, in a real browser, at desktop and
// laptop sizes, and looks. Run it with the Playwright tool's "run code" call (filename: this file)
// while the backend (no model needed), the app and the MUD are all running.
//
// What a room must print is worked out here from the backend's layout (GET /api/institute/layout):
// its description and its doors. The terminal is read as drawn, row by row, each run of text with its
// colour:
// - the rows under the room's name, joined by single spaces, are the description: the text is the
//   layout's, and no word is broken across two rows; no row of the room is longer than 78 characters;
// - the exits the terminal lists are the layout's doors (and the stairs, where the room has them);
// - a door's name is coloured in the description wherever it stands as whole words, in the colour it
//   has in the list of exits, and no other word of the description is coloured;
// - the room's name is coloured apart; a room's line on its commands (the library's, a simulation
//   room's) is quieter than the description, with its commands in the labels' colour, and no other
//   room has such a line.
// The terminal draws only the rows it shows, so the walk first drags the edge above the terminal up,
// as a reader would. The walk only reads: it types the rooms' names, `look` and `quit`, and writes
// nothing but pictures (into screens/new-app/descriptions/walk/). It returns one line per check: ok,
// or what went wrong; and every request the backend refused.
//
// The app's pages (L91): after the visitor has left, the box beside the floor plan must show a chosen
// room's description under its one sentence; a room with no screen of its own must show its
// description above the line its page had before, and a room still to build above its placeholder;
// a working room's page must keep its one sentence and show no description of its own (the terminal
// under it prints the description). The pages' texts are read from their paragraphs, which the
// terminal's rows are not.
//
// The app following the character (L93, docs/plans/following-mend.md), before the visitor leaves:
// two walks typed close together must end in the second room, with the page's script slowed eight
// times (the browser's own tool for a slow machine), whether the second room has a page or not; and
// the browser's back to a page the character once walked into must take the character there.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/descriptions/walk'
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const WIDTH = 78 // the MUD folds a room's text at this many characters
  const ROWS = 32 // the rows the terminal must show for the longest look (the cold storage room's) to stand whole
  const PICTURED = ['entrance_hall', 'library', 'public_sim_1', 'cold_storage', 'linguistics']
  const ROUNDS = 6 // of two walks typed close together, each round in both shapes
  const SLOWED = 8 // times slower, the page's script in those rounds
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
      if (Date.now() > end) throw new Error(typeof note === 'function' ? await note() : note)
      await page.waitForTimeout(150)
    }
  }
  const norm = text => String(text).replace(/\s+/g, ' ').trim()
  // where two texts part, with a little of each around it
  const parting = (found, wanted) => {
    let i = 0
    while (i < found.length && i < wanted.length && found[i] === wanted[i]) i += 1
    return `the terminal has "…${found.slice(Math.max(0, i - 30), i + 30)}", the layout "…${wanted.slice(Math.max(0, i - 30), i + 30)}"`
  }
  const get = async route => {
    const reply = await page.request.get(`${API}${route}`)
    expect(reply.ok(), `the backend answered ${reply.status()} for ${route}`)
    return reply.json()
  }
  // a refused request is logged by the browser as an error too; refused requests are listed apart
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

  // ---- What the layout holds, worked out here ----
  const { layout } = await get('/api/institute/layout')
  const byId = Object.fromEntries(layout.rooms.map(r => [r.id, r]))
  const hall = byId[layout.entrance]
  const beside = id => layout.doors.filter(d => d.includes(id)).map(d => (d[0] === id ? d[1] : d[0]))
  // the rooms to walk into, in order, to get from one room to another by the fewest doors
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
  // a door is typed, and listed, by the name of the room it leads to, in lower case
  const exitNames = room => [...beside(room.id).map(id => byId[id].name.toLowerCase()), ...(room.stairs ? ['stairs'] : [])]
  // The rule for a door's name in a description: coloured wherever it stands as whole words, whatever
  // its case, the longest name first
  const escaped = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const namesIn = (text, names) => {
    const either = [...names].sort((a, b) => b.length - a.length).map(n => n.split(/\s+/).map(escaped).join('\\s+')).join('|')
    return either ? [...text.matchAll(new RegExp(`(?<!\\w)(?:${either})(?!\\w)`, 'gi'))].map(m => norm(m[0]).toLowerCase()) : []
  }

  // ---- The terminal ----
  // The dock's line: "MUD terminal <status> · <room>" and, last, "open" when it is folded or "fold" when it is open
  const dock = async () => norm(await page.getByText('MUD terminal').locator('..').innerText())
  const folded = async () => /open$/.test(await dock())
  // The terminal as drawn: each row's text, and its runs (a piece of text and the class its colour has)
  const drawn = () => page.evaluate(() => [...document.querySelectorAll('.xterm-rows > div')].map(row => ({
    text: row.textContent.replace(/\u00a0/g, ' ').trimEnd(),
    runs: [...row.querySelectorAll('span')]
      .map(s => ({ text: s.textContent.replace(/\u00a0/g, ' '), colour: (String(s.className).match(/xterm-fg-\d+/) || [''])[0] }))
      .filter(run => run.text.trim()),
  })))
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
      const r = (await drawn()).map(row => row.text).filter(Boolean)
      stood = r.length >= 2 && r[r.length - 1] === '>' && /^=+$/.test(r[r.length - 2]) ? stood + 1 : 0
      if (stood < 3) await page.waitForTimeout(450)
      return stood >= 3
    }, "the MUD's welcome did not come", 25000)
  }
  // The dock's line names the room the character stands in, whole: "Linguistics" must not be taken for
  // "Linguistics simulation room". (It was, until 2026-12-29: the walk then typed its next line before
  // the character had left the simulation room, two walks reached the app close together, and on a busy
  // machine the app pulled the character back into the department; see the run log.)
  const inRoom = name => until(async () => (await dock()).replace(/ (?:fold|open)$/, '').endsWith(`· ${name}`), () => `the character is not in ${name}`, 12000)
  // The edge between the page and the terminal, dragged up until the terminal shows enough rows
  const tall = async () => {
    const edge = await page.locator('[role=separator][aria-orientation=horizontal]').first().boundingBox()
    expect(edge, 'the edge above the terminal was not found')
    const x = edge.x + edge.width / 2
    await page.mouse.move(x, edge.y + edge.height / 2)
    await page.mouse.down()
    await page.mouse.move(x, 300, { steps: 8 })
    await page.mouse.move(x, 150, { steps: 8 })
    await page.mouse.up()
    await until(async () => (await drawn()).length >= ROWS, async () => `the terminal shows ${(await drawn()).length} rows, fewer than ${ROWS}`, 8000)
  }
  // What `look` printed: the rows from the room's name, under the last "> look", down to the prompt
  const looked = async room => {
    let block = []
    await type('look')
    await until(async () => {
      const rows = (await drawn()).filter(row => row.text)
      const at = rows.map(row => row.text).lastIndexOf('> look')
      if (at < 0 || rows[rows.length - 1].text !== '>' || at + 2 >= rows.length) return false
      block = rows.slice(at + 1, rows.length - 1)
      return block[0].text === room.name
    }, () => `look did not print ${room.name}: the rows under it begin "${block.length ? block[0].text.slice(0, 60) : ''}"`, 12000)
    return block
  }
  // The parts of a look: the name, the description's rows, the row on the room's commands if it has
  // one, the exits' rows, and what stands under them (the people)
  const parts = (block, room) => {
    const wanted = norm(room.description)
    let n = 0
    let said = ''
    while (n + 1 < block.length && said.length < wanted.length) { n += 1; said = norm(`${said} ${block[n].text}`) }
    expect(said === wanted, `the rows under the name are not the description: ${parting(said, wanted)}`)
    const from = block.findIndex(row => row.text.startsWith('Exits:'))
    expect(from > n, 'the exits are not listed under the description')
    let to = from + 1
    while (to < block.length && block[to].text.startsWith('  ')) to += 1
    return { name: block[0], text: block.slice(1, n + 1), hint: block.slice(n + 1, from), exits: block.slice(from, to), under: block.slice(to) }
  }

  for (const size of SIZES) {
    const refusedBefore = refused.length
    await page.setViewportSize({ width: size.width, height: size.height })
    await page.goto(`${APP}/rooms/${hall.id}`)
    await page.waitForTimeout(3000)
    if (!/ connected/.test(await dock())) {
      results.push(`${size.name} | the MUD is closed (the dock says "${await dock()}"): nothing walked | FAILED: start the MUD's containers first`)
      continue
    }
    let here = hall.id
    let ready = false

    await check(size, 'a visitor connects in the entrance hall, with the terminal open and its edge dragged up', async () => {
      if (await folded()) await page.getByText('MUD terminal').click()
      await tall()
      await welcomed()
      await type('connect guest')
      await until(async () => (await drawn()).some(row => row.text.includes('You become Guest')), 'the visitor was not let in', 12000)
      await inRoom(hall.name)
      ready = true
    })
    if (!ready) continue

    for (const room of layout.rooms) {
      const hinted = room.opens === 'library' || room.opens === 'simulation'
      await check(size, `${room.name}: look prints the layout's description with no word broken and no row over ${WIDTH}, its doors' names coloured as in its exits and nothing else, its exits the layout's doors${hinted ? ', its line on its commands quieter' : ''}`, async () => {
        for (const step of way(here, room.id)) {
          await type(byId[step].name.toLowerCase())
          await inRoom(byId[step].name)
          here = step
        }
        const block = await looked(room)
        const long = block.filter(row => row.text.length > WIDTH)
        expect(!long.length, `a row is ${long.length ? long[0].text.length : 0} characters long: "${long.length ? long[0].text.slice(0, 80) : ''}"`)
        const look = parts(block, room)

        // the exits listed are the layout's doors
        const listed = norm(look.exits.map(row => row.text).join(' ')).replace(/^Exits:\s*/, '').split(/\s*,\s*(?:and\s+)?|\s+and\s+/).filter(Boolean)
        const doors = exitNames(room)
        expect(JSON.stringify([...listed].sort()) === JSON.stringify([...doors].sort()), `the terminal lists the exits ${listed.join(', ')}; the layout's doors are ${doors.join(', ')}`)

        // colours: the label, the doors' names, the room's name
        const exitRuns = look.exits.flatMap(row => row.runs)
        const label = exitRuns[0].colour
        expect(label && exitRuns[0].text.trim() === 'Exits:', 'the exits\' label is not coloured')
        const doorColours = [...new Set(exitRuns.slice(1).map(run => run.colour).filter(Boolean))]
        expect(doorColours.length === 1 && doorColours[0] !== label, `the exits' names are in ${doorColours.length} colours (${doorColours.join(', ')})`)
        const door = doorColours[0]
        const bare = exitRuns.slice(1).filter(run => !run.colour).map(run => run.text.trim()).filter(text => !/^(,|and|, and)$/.test(text))
        expect(!bare.length, `an exit's name is not coloured: "${bare[0]}"`)
        expect(look.name.runs.length && look.name.runs.every(run => run.colour && run.colour !== door && run.colour !== label), "the room's name is not coloured apart")

        // in the description: the doors' names, wherever they stand, and nothing else
        const coloured = look.text.flatMap(row => row.runs).filter(run => run.colour)
        const other = coloured.filter(run => run.colour !== door)
        expect(!other.length, `a word of the description is in another colour: "${other.length ? other[0].text : ''}"`)
        const shown = norm(coloured.map(run => run.text).join(' ')).toLowerCase()
        const named = namesIn(room.description, doors).join(' ')
        expect(shown === named, `coloured in the description: "${shown}"; the doors' names it says: "${named}"`)

        // the line on the room's commands
        expect(look.hint.length === (hinted ? 1 : 0), hinted ? `${look.hint.length} rows between the description and the exits, not the one line on its commands`
          : `a row stands between the description and the exits: "${look.hint.length ? look.hint[0].text.slice(0, 80) : ''}"`)
        if (hinted) {
          const runs = look.hint[0].runs
          expect(runs.every(run => run.colour && run.colour !== door), 'the line on its commands is in the description\'s colour, or a door\'s')
          expect(runs.some(run => run.colour === label) && runs.some(run => run.colour !== label), 'the line on its commands does not pick out its commands')
        }
        if (PICTURED.includes(room.id)) await page.screenshot({ path: `${SHOTS}/look-${room.id.replace(/_/g, '-')}-${size.name}.png` })
      })
    }

    // ---- The app following the character ----
    const dept = layout.rooms.find(room => room.opens === 'department' && layout.rooms.some(sim => sim.opens === 'simulation' && sim.department === room.department))
    const sim = dept && layout.rooms.find(room => room.opens === 'simulation' && room.department === dept.department)
    const passage = dept && beside(dept.id).map(id => byId[id]).find(room => room.corridor)
    const walkTo = async id => {
      for (const step of way(here, id)) {
        await type(byId[step].name.toLowerCase())
        await inRoom(byId[step].name)
        here = step
      }
    }
    const standing = async () => ((/· (.*?)(?: (?:fold|open))?$/.exec(await dock()) || [])[1] || '?')
    const pathname = () => new URL(page.url()).pathname
    if (dept && sim && passage) {
      await check(size, `two walks typed close together end in the second room, the page's script slowed ${SLOWED} times (${ROUNDS} rounds: from the ${sim.name.toLowerCase()} into ${dept.name.toLowerCase()} and at once on into the ${passage.name.toLowerCase()}, which has no page; then back into ${dept.name.toLowerCase()} and at once on into the ${sim.name.toLowerCase()}, which has one)`, async () => {
        await walkTo(sim.id)
        const cdp = await page.context().newCDPSession(page)
        const pulled = []
        // The two walks are typed one after the other with no wait between, so the MUD names both rooms
        // before the app has shown the first. (Waiting for the dock to name the first room is already too
        // long: tried on 2026-12-30 with the mend taken out, that way showed no fault in 12 pairs.)
        const twoWalks = async (round, first, second, page_) => {
          await page.waitForTimeout(700)
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOWED })
          try {
            await type(first.name.toLowerCase())
            await type(second.name.toLowerCase())
            await page.waitForTimeout(3000)
          } finally {
            await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
          }
          await page.waitForTimeout(600)
          const ended = await standing()
          const shown = pathname()
          if (ended !== second.name || shown !== `/rooms/${page_.id}`) pulled.push(`round ${round + 1}, into ${second.name.toLowerCase()}: the character is in ${ended.toLowerCase()} and the page is ${shown}`)
          // on from where the round should have ended, whatever happened
          if (ended !== second.name) { await type(second.name.toLowerCase()); await inRoom(second.name) }
          here = second.id
        }
        try {
          for (let round = 0; round < ROUNDS; round += 1) {
            await twoWalks(round, dept, passage, dept) // a corridor leaves the page where it is
            await twoWalks(round, dept, sim, sim)
          }
        } finally {
          await cdp.detach().catch(() => {})
        }
        expect(!pulled.length, `${pulled.length} of ${ROUNDS * 2} pairs of walks went wrong: ${pulled.slice(0, 3).join('; ')}`)
      })

      await check(size, `the browser's back to a page the character once walked into takes the character there (from ${dept.name.toLowerCase()} back to the ${sim.name.toLowerCase()})`, async () => {
        await walkTo(sim.id)
        await until(async () => pathname() === `/rooms/${sim.id}`, () => `the page is ${pathname()}, not the ${sim.name.toLowerCase()}'s`)
        await walkTo(dept.id)
        await until(async () => pathname() === `/rooms/${dept.id}`, () => `the page did not follow into ${dept.name.toLowerCase()}: it is ${pathname()}`)
        await page.goBack()
        await until(async () => pathname() === `/rooms/${sim.id}`, () => `back led to ${pathname()}`)
        await inRoom(sim.name)
        here = sim.id
      })
    }

    await check(size, 'the visitor leaves', async () => {
      await type('quit')
      await page.waitForTimeout(1200)
    })

    // the app's pages
    // as written, not as styled: a label drawn in capitals reads as it is written
    const paragraphs = async () => (await page.locator('p').allTextContents()).map(norm)
    const opened = async room => {
      await page.goto(`${APP}/rooms/${room.id}`)
      await page.getByRole('heading', { level: 1, name: room.name, exact: true }).waitFor({ timeout: 15000 }).catch(() => {})
    }
    const noScreen = layout.rooms.filter(room => room.corridor || room.opens === null)
    const toBuild = layout.rooms.filter(room => room.opens === 'meeting')
    const working = layout.rooms.filter(room => !noScreen.includes(room) && !toBuild.includes(room))

    await check(size, `the box beside the floor plan shows a chosen room's description under its one sentence (${[working[0], noScreen[0], toBuild[0]].filter(Boolean).map(room => room.name.toLowerCase()).join(', ')}, the observatory)`, async () => {
      await page.goto(`${APP}/rooms/${hall.id}`)
      const box = page.getByRole('complementary', { name: 'The room chosen' })
      const chosen = [working[0], noScreen[0], toBuild[0], layout.rooms.find(room => room.opens === 'observatory')].filter(Boolean)
      for (const room of chosen) {
        await page.getByRole('button', { name: room.name, exact: true }).click()
        await box.getByRole('heading', { level: 2, name: room.name, exact: true }).waitFor({ timeout: 8000 })
        const shown = (await box.locator('p').allTextContents()).map(norm)
        const sentence = shown.indexOf(norm(room.summary))
        const about = shown.indexOf(norm(room.description))
        expect(sentence >= 0, `${room.name}: the box does not show its one sentence`)
        expect(about === sentence + 1, `${room.name}: the box shows ${about < 0 ? 'no description' : 'the description apart from the sentence'}; its paragraphs begin ${shown.slice(0, 3).map(text => `"${text.slice(0, 40)}"`).join(', ')}`)
      }
      await page.screenshot({ path: `${SHOTS}/app-box-${size.name}.png` })
    })

    await check(size, `a room with no screen of its own shows its description above the line its page had (${noScreen.map(room => room.name.toLowerCase()).join(', ')}); a room still to build shows its above the placeholder (${toBuild.map(room => room.name.toLowerCase()).join(', ')})`, async () => {
      for (const room of noScreen) {
        await page.goto(`${APP}/rooms/${room.id}`)
        const line = `The ${room.name.toLowerCase()} is ${room.corridor ? 'a way through' : 'a place'} in the MUD, with no page in the app.`
        await page.getByText(line, { exact: true }).waitFor({ timeout: 15000 })
        const shown = await paragraphs()
        const at = shown.indexOf(line)
        expect(at > 0 && shown[at - 1] === norm(room.description), `${room.name}: above its line stands "${at > 0 ? shown[at - 1].slice(0, 60) : 'nothing'}", not its description`)
      }
      for (const room of toBuild) {
        await opened(room)
        await page.getByText('Placeholder', { exact: true }).waitFor({ timeout: 15000 })
        const shown = await paragraphs()
        const at = shown.indexOf('Placeholder')
        expect(at > 0 && shown[at - 1] === norm(room.description), `${room.name}: above its placeholder stands "${at > 0 ? shown[at - 1].slice(0, 60) : 'nothing'}", not its description`)
        expect(shown.includes(norm(room.summary)), `${room.name}: its one sentence is gone from the top of its page`)
      }
      await page.screenshot({ path: `${SHOTS}/app-no-screen-${size.name}.png` })
    })

    await check(size, `a working room's page shows no description of its own (${working.length} rooms)`, async () => {
      for (const room of working) {
        await opened(room)
        await page.waitForTimeout(400)
        const shown = await paragraphs()
        expect(!shown.includes(norm(room.description)), `${room.name}: its page shows its description`)
      }
    })

    await check(size, 'nothing the pages asked for was refused', async () => {
      const fresh = [...new Set(refused.slice(refusedBefore))]
      expect(!fresh.length, `refused: ${fresh.join(', ')}`)
    })
  }

  return { results, refused: [...new Set(refused)].sort(), errors: real([...new Set(errors)]).slice(0, 12) }
}
