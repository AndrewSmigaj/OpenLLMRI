// The lens workshop's walk (docs/plans/new-app-step-7.md, step A6): every line of the new app's
// checklist for the workshop and the shell's lines for a room (docs/architecture/plan.md "The new
// app's checklist"), in a real browser against the real backend, at desktop and laptop sizes, with
// pictures into screens/new-app/workshop/new/ named as Build's are in original/. Run it with the
// Playwright tool's "run code" call (filename: this file) while the backend (no model needed) and the
// app are up; the MUD may be stopped.
//
// It reads lenses that are in this lake: on the tank capture a saved and validated lens, a tuned
// one, the lens on attention's write and a legacy schema; on the objects capture a mass-mean axis and
// a lens whose axes analysis has run. Its last part starts jobs from the room's own forms, on about
// 100 items of the tank capture: a preview of one layer, a build, a validation, a new version cut from
// a click on the k profile, the smallest search, the axes analysis and a mass-mean axis. After the
// jobs at each size comes the layers at a glance (the flat plots; nothing is started), then the new
// kinds of lens (step B4): the form with one reduction and one grouping in view at a time, and from it a
// preview, a lens on PCA with K-means, its validation, a version, its smallest search and its axes
// analysis, and a lens on PCA with Ward, validated. Last come the lenses of designed values
// (docs/plans/designed-value-lenses.md, step 3): the third approach in the new-lens panel, and from
// its form a mass-mean lens on every item of the tank capture and a logistic one on two chosen
// values, their results, a reading, the comparison and the way to the observatory (where the lens on
// two values, whose items no lens on attention's write holds, is offered no build from the attention
// row); the capture's three kept lenses of designed values compared with its six kinds of lens with
// nodes (step 5: `/cluster` OP-L13 built them; the walk reads them and builds none); then the old
// Build and Layers pages with such a lens (step 4: none of their own files is touched, so this is how
// they stand until they go): each button of Build's card pressed, a search and a new k ending in the
// backend's refusal, and never Build's own Build button. The jobs' parts
// leave eight small lenses in the lake (MADE, KINDS and VALUES below; no route deletes a lens), once:
// a later run finds them and reads them without starting the job again. It never presses Save, a
// report's Write button or the analysts' test, each of which starts analysts.
//
// Its `show` command reaches every open app, so close other windows of the app first. It returns one
// line per check: ok, or what went wrong; then the requests the backend refused.
async (page) => {
  const APP = 'http://localhost:5173'
  const API = 'http://localhost:8000'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/workshop/new'
  const TANK = 'session_1434a9be'
  const OBJECTS = 'session_2be574c4'
  const VALIDATED = 'tank-k5-n15' // saved, validated
  const TUNED = 'tank-k5-n15-tuned'
  const ATTENTION = 'tank-k5-n15-attention' // the lens on attention's write
  const LEGACY = 'tank_polysemy_k6_n15'
  const AXIS = 'harm-axis-v2' // a mass-mean axis on the objects capture
  const AXES_RUN = 'objects-k3-n15-tuned' // a lens whose axes analysis has run
  const MADE = { lens: 'walk-bench', tuned: 'walk-bench-tuned', axis: 'walk-axis' } // what the jobs part leaves, on the tank capture
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const ONLY = null // a pattern, for a second look at one part: only the checks whose line matches are run
  const ONLY_SIZE = null // '1600' or '1280', for a second look at one size
  const JOB = 170000 // the longest a check waits for a job; one that runs out says so and is run again
  const SEARCH = 420000 // and for a search, which also builds and validates its tuned lens

  const results = []
  const errors = []
  const failed = [] // requests the backend refused (a lens answers 404 for what isn't worked out yet)
  const onPageError = e => errors.push(String(e).slice(0, 200))
  const onConsole = m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) }
  const onResponse = r => { if (r.status() >= 400) failed.push(`${r.status()} ${new URL(r.url()).pathname}`) }
  page.on('pageerror', onPageError)
  page.on('console', onConsole)
  page.on('response', onResponse)
  // a refused request is logged by the browser as an error too, and so is the stopped MUD's socket: listed apart
  const real = list => list.filter(text => !text.startsWith('Failed to load resource') && !/WebSocket connection to 'ws:/.test(text))

  const param = key => new URL(page.url()).searchParams.get(key)
  const path = () => new URL(page.url()).pathname
  const expect = (condition, note) => { if (!condition) throw new Error(note) }
  const until = async (test, note, ms = 8000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? await note() : note)
      await page.waitForTimeout(200)
    }
  }
  const seen = (locator, note, least = 1, ms = 8000) => until(async () => (await locator.count()) >= least, note, ms)
  const gone = (locator, note) => until(async () => (await locator.count()) === 0, note)
  const address = (key, value) => until(() => (param(key) ?? '') === value, () => `${key} is "${param(key)}" in the address, not "${value}"`, 5000)
  const text = async locator => ((await locator.innerText()) || '').replace(/\s+/g, ' ').trim()
  const api = async route => (await page.request.get(`${API}${route}`)).json()
  const lensesOf = async session => { const found = await api(`/api/sessions/${session}/lenses`); return found.lenses ?? found }
  const lensNamed = async name => (await lensesOf(TANK)).find(lens => lens.name === name && !lens.legacy) ?? null

  const query = (session, lens, open = '', legacy = false) =>
    `session=${session}&lens=${lens}${legacy ? '&legacy=1' : ''}${open ? `&open=${open}` : ''}`
  const list = () => page.getByRole('navigation', { name: "The capture's lenses" })
  const bench = () => page.locator('[data-panel][id="bench"]')
  const lensBox = name => page.getByRole('region', { name: `The lens ${name}`, exact: true })
  const room = async (search) => {
    await page.goto(`${APP}/rooms/lens_workshop?${search}`)
    await list().getByRole('button').first().waitFor({ timeout: 30000 })
    await page.waitForTimeout(500)
  }
  // A folding panel of the bench, by the start of its title line
  const triggers = within => within.locator('button[aria-expanded][data-state]').filter({ hasText: /^▸/ })
  const trigger = title => triggers(bench()).filter({ hasText: new RegExp(`^▸\\s*${title}`) })
  const panel = title => trigger(title).locator('xpath=../..')
  const isOpen = async title => (await trigger(title).getAttribute('aria-expanded')) === 'true'
  const setPanel = async (title, on) => { if ((await isOpen(title)) !== on) await trigger(title).click() }
  const charts = (title, least, ms = 15000) => seen(panel(title).locator('canvas'), `${title}: fewer than ${least} charts are drawn`, least, ms)
  const shot = async (size, part) => page.screenshot({ path: `${SHOTS}/workshop-${size.name}-${part}.png` })
  // A part of the bench scrolled to its top, then pictured a window at a time (-2, -3)
  const shotOf = async (locator, size, part, most = 3) => {
    await locator.evaluate(el => el.scrollIntoView({ block: 'start' }))
    await page.waitForTimeout(600)
    const box = await locator.evaluate(el => ({ height: el.getBoundingClientRect().height, view: el.closest('.overflow-y-auto').clientHeight }))
    const count = Math.max(1, Math.min(most, Math.ceil(box.height / box.view)))
    for (let i = 0; i < count; i++) {
      if (i > 0) {
        await locator.evaluate((el, by) => el.closest('.overflow-y-auto').scrollBy(0, by), box.view - 60)
        await page.waitForTimeout(500)
      }
      await shot(size, i ? `${part}-${i + 1}` : part)
    }
  }
  // What an export menu's item saves: its file's name and text
  const exported = async (menu, item) => {
    const saved = page.waitForEvent('download', { timeout: 8000 })
    await menu.click()
    await page.getByRole('button', { name: item }).click()
    const download = await saved
    const chunks = []
    for await (const chunk of await download.createReadStream()) chunks.push(chunk)
    return { name: download.suggestedFilename(), text: Buffer.concat(chunks).toString('utf8') }
  }
  const fits = async locator => locator.evaluate(el => el.scrollWidth <= el.clientWidth + 1)
  const show = view => page.request.post(`${API}/api/commands`, { data: { verb: 'show', by: 'the-walk', view } })

  const check = async (size, line, run) => {
    if (ONLY && !ONLY.test(line)) return
    const before = errors.length
    try {
      await run()
      const fresh = real(errors.slice(before))
      results.push(`${size.name} | ${line} | ${fresh.length ? `console errors: ${fresh.join(' / ')}` : 'ok'}`)
    } catch (e) {
      results.push(`${size.name} | ${line} | FAILED: ${String(e.message || e).split('\n')[0].slice(0, 240)}`)
    }
  }

  // A cell of the k profile, in its grid inside the chart's margins: 24 layers across, k 2 to 10 upward
  const profileSpot = (at, layer, k) => ({ x: at.x + 40 + ((at.width - 110) * (layer + 0.5)) / 24, y: at.y + at.height - 64 - ((at.height - 92) * (k - 1.5)) / 9 })
  const listPanel = () => page.locator('[data-panel][id="list"]')
  const inList = name => list().getByRole('button').filter({ has: page.getByText(name, { exact: true }) })
  const buildForm = () => page.getByRole('group', { name: 'Build a lens with nodes per layer' })
  const titleOf = async title => (await text(trigger(title))).replace(/^▸ ?/, '')

  // What the room shows of lenses that are there: nothing is started
  const reading = async (size) => {
    await check(size, 'the room: the list by approach, the bench for the chosen lens, each folded panel saying where the lens stands', async () => {
      await room(query(TANK, VALIDATED))
      expect(path() === '/rooms/lens_workshop', `the page is ${path()}`)
      await seen(list().getByRole('region', { name: 'Lenses with nodes' }).getByRole('button'), 'the list has fewer than six lenses with nodes', 6)
      await seen(list().getByRole('region', { name: 'Legacy schemas' }).getByRole('button'), 'the list has fewer than five legacy schemas', 5)
      const chosen = await text(list().locator('button[aria-current="true"]'))
      expect(/UMAP, Ward v1 saved · κ 0\.62 at L13/.test(chosen), `the chosen lens's line reads "${chosen}"`)
      const box = lensBox(VALIDATED)
      const head = await text(box.locator('header'))
      expect(/v1 saved/.test(head) && /held out: κ 0\.62 at L13 \(k 5\)/.test(head), `the header reads "${head.slice(0, 200)}"`)
      for (const name of ['Validate again', 'Rebuild with…', 'Open in the observatory'])
        await seen(box.getByRole('button', { name, exact: true }), `no "${name}" button`)
      const lines = (await triggers(bench()).allInnerTexts())
        .map(line => line.replace(/\s+/g, ' ').replace(/^▸ ?/, '').trim())
      const want = [/^New lens$/, /^Compare lenses \d+ validated$/, /^Layers at a glance 24 flat plots$/, /^Validation κ 0\.62 at L13 \(k 5\) · weaker folds$/,
        /^k per layer and versions v1 saved · 1 version$/, /^Tune$/, /^Axes (not run|run)$/, /^Report$/]
      expect(lines.length === want.length && want.every((line, i) => line.test(lines[i])), `the title lines read: ${lines.join(' | ')}`)
      expect((param('open') ?? '') === '', `open is "${param('open')}" on a plain link`)
      const dock = await page.locator('[data-panel][id="dock"]').boundingBox()
      expect(dock && dock.height < 60, `the terminal is not folded: its dock is ${dock && Math.round(dock.height)} px tall`)
      await shot(size, 'top')
    })

    await check(size, 'the top bar: the capture and the lens, legacy schemas apart; a lens chosen in the list or the top bar is in the address', async () => {
      await room(query(TANK, VALIDATED))
      const capture = page.locator('select').nth(0)
      const lens = page.locator('select').nth(1)
      expect((await capture.inputValue()) === TANK, `the capture picker holds ${await capture.inputValue()}`)
      const groups = await lens.locator('optgroup').evaluateAll(all => all.map(group => group.label))
      expect(groups.includes('Lenses') && groups.includes('Legacy schemas'), `the lens picker's groups are ${groups.join(', ')}`)
      await inList(TUNED).click()
      await address('lens', TUNED)
      await seen(lensBox(TUNED), 'the bench did not take the lens chosen in the list')
      expect((await lens.inputValue()).endsWith(TUNED), `the lens picker holds ${await lens.inputValue()}`)
      await seen(trigger('Tuning'), 'a tuned lens has no Tuning panel')
      expect(/tuned: test AMI/.test(await text(lensBox(TUNED).locator('header'))), 'the tuned badge is missing')
      const value = await lens.locator('option').evaluateAll((all, name) => (all.find(o => o.textContent.trim().startsWith(name)) || {}).value, LEGACY)
      await lens.selectOption(value)
      await address('lens', LEGACY)
      const box = lensBox(LEGACY)
      await seen(box, 'the bench did not take the legacy schema')
      expect(/legacy/.test(page.url()), `the address does not say the schema is a legacy one: ${page.url().split('?')[1]}`)
      const head = await text(box)
      expect(/legacy schema · 499 items/.test(head) && /Built before lenses/.test(head), `the legacy schema's header reads "${head.slice(0, 160)}"`)
      expect((await triggers(box).count()) === 0, 'a legacy schema shows sections')
      expect((await box.getByRole('button', { name: 'Rebuild with…' }).count()) === 0, 'a legacy schema offers a rebuild')
      await seen(box.getByRole('button', { name: 'Open in the observatory' }), 'a legacy schema has no way to the observatory')
      expect((await text(list().locator('button[aria-current="true"]'))).startsWith(LEGACY), 'the list does not mark the legacy schema')
      await shot(size, 'legacy')
    })

    await check(size, 'the open panels are in the address, in the bench\'s order, and a reload keeps them', async () => {
      await room(query(TANK, VALIDATED, 'validation+versions'))
      expect(await isOpen('Validation') && await isOpen('k per layer'), 'the panels the address names are not open')
      expect(!(await isOpen('Report')) && !(await isOpen('Tune')), 'a panel the address does not name is open')
      await setPanel('Validation', false)
      await address('open', 'versions')
      await setPanel('Report', true)
      await address('open', 'versions report')
      await page.reload()
      await list().getByRole('button').first().waitFor({ timeout: 20000 })
      await until(async () => await isOpen('Report') && await isOpen('k per layer') && !(await isOpen('Validation')), 'the reload lost the open panels')
    })

    await check(size, 'validation: held-out scores across the layers and the k profile, each chart with its exports', async () => {
      await room(query(TANK, VALIDATED, 'validation'))
      await charts('Validation', 3)
      const menus = panel('Validation').getByRole('button', { name: 'Export ▾' })
      await seen(menus, 'the validation charts have fewer than three export menus', 3)
      const names = []
      for (let i = 0; i < 3; i++) {
        const file = await exported(menus.nth(i), 'JSON data')
        expect(JSON.parse(file.text).recipe, `the export ${file.name} carries no recipe`)
        names.push(file.name)
      }
      expect(names.some(name => /k_profile/.test(name)), `no export is the k profile's: ${names.join(', ')}`)
      await shotOf(panel('Validation'), size, 'validation')
    })

    await check(size, 'k per layer: the suggestions beside each layer\'s k, the k profile to click, a row taken whole; nothing cut, Save not pressed', async () => {
      await room(query(TANK, TUNED, 'versions'))
      const body = panel('k per layer')
      const table = body.getByRole('table', { name: 'k per layer' })
      await seen(table.getByRole('spinbutton'), 'the k table has fewer than 24 boxes', 24)
      for (const row of ['elbow', 'silhouette', 'levels', 'held-out best'])
        await seen(table.getByRole('button', { name: row, exact: true }), `no "${row}" row`)
      expect(await fits(table.locator('xpath=..')), 'the k table scrolls sideways')
      const cut = body.getByRole('button', { name: 'Cut a new version with these k' })
      expect(await cut.isDisabled(), 'a version can be cut before any k is changed')
      const profile = body.getByRole('img', { name: /The k profile/ }).locator('canvas').first()
      await profile.waitFor({ timeout: 15000 })
      await page.waitForTimeout(800)
      const at = await profile.boundingBox()
      const l10 = body.getByRole('spinbutton', { name: 'k at L10', exact: true })
      const was = await l10.inputValue()
      const next = was === '7' ? 6 : 7
      const spot = profileSpot(at, 10, next)
      await page.mouse.click(spot.x, spot.y)
      await until(async () => (await l10.inputValue()) === String(next), async () => `a click on the profile at L10, k ${next} left L10 at k ${await l10.inputValue()}`)
      expect(await cut.isEnabled(), 'a changed k does not let a version be cut')
      await shotOf(body, size, 'k-per-layer-draft', 1)
      await body.getByRole('button', { name: 'reset', exact: true }).click()
      await until(async () => (await l10.inputValue()) === was, 'reset did not put L10 back')
      await table.getByRole('button', { name: 'elbow', exact: true }).click()
      await page.waitForTimeout(400)
      const row = (await table.locator('tr').filter({ has: page.getByRole('button', { name: 'elbow', exact: true }) }).locator('td').allInnerTexts()).slice(1)
      const boxes = await table.getByRole('spinbutton').evaluateAll(all => all.map(box => box.value))
      const off = row.findIndex((value, i) => /^\d+$/.test(value.trim()) && value.trim() !== boxes[i])
      expect(off < 0, `after taking the elbow row, the box at index ${off} holds ${boxes[off]} beside the row's ${row[off]}`)
      if (await cut.isEnabled()) await body.getByRole('button', { name: 'reset', exact: true }).click()
      await seen(body.getByRole('button', { name: /^Save v\d+$/ }), 'a draft version has no Save button') // never pressed: a save starts the analysts
      await seen(body.getByRole('textbox', { name: 'Keywords for the saved version' }), 'no box for a saved version\'s keywords')
      await shotOf(body, size, 'k-per-layer')
      await room(query(TANK, VALIDATED, 'versions'))
      await seen(panel('k per layer').getByText('v1 is saved'), 'a saved version does not say so')
      expect((await panel('k per layer').getByRole('button', { name: /^Save v/ }).count()) === 0, 'a saved version offers Save again')
    })

    await check(size, 'compare: lenses on one chart by held-out score, the key to a tuned lens\'s test line, the export', async () => {
      await room(query(TANK, TUNED))
      await listPanel().getByRole('button', { name: 'Compare', exact: true }).click()
      await address('open', 'compare')
      expect(/^Compare lenses \d+ validated/.test(await titleOf('Compare lenses')), 'the title line does not count the validated lenses')
      await charts('Compare lenses', 1)
      const body = await text(panel('Compare lenses'))
      expect(/Solid: held out on the lens's own folds/.test(body) && /test portion/.test(body), 'the key to the chart\'s lines is missing')
      const file = await exported(panel('Compare lenses').getByRole('button', { name: 'Export ▾' }), 'JSON data')
      expect(JSON.parse(file.text).recipe && /"warnings"/.test(file.text), `the export ${file.name} has no recipe or no warnings`)
      await shotOf(panel('Compare lenses'), size, 'compare', 1)
    })

    await check(size, 'tune: the form with its estimate and its check on the name, Advanced with the grid as values to switch; a tuned lens\'s charts and winners', async () => {
      await room(query(TANK, VALIDATED, 'tune'))
      const form = page.getByRole('group', { name: `Tune ${VALIDATED}`, exact: true })
      await seen(form, 'the tune form is not drawn')
      const estimate = () => text(form.getByText(/settings × \d+ layers/))
      const first = await estimate()
      expect(/^9 settings × 24 layers × 5 folds × 5 test draws: about \d+ min to search/.test(first), `the estimate reads "${first}"`)
      await seen(form.getByText(/a lens of this name exists/), 'a taken name is not refused')
      expect(await form.getByRole('button', { name: 'Tune', exact: true }).isDisabled(), 'Tune is on with a taken name')
      await form.getByRole('button', { name: /^Advanced/ }).click()
      await form.getByRole('group', { name: 'Dimensions', exact: true }).getByRole('button', { name: '12', exact: true }).click()
      await until(async () => /^6 settings/.test(await estimate()), async () => `with a dimension switched off the estimate reads "${await estimate()}"`)
      for (const name of ['k from', 'k to', 'Test share', 'Folds', 'Test draws'])
        await seen(form.getByRole('slider', { name, exact: true }), `no "${name}" slider`)
      await seen(form.getByRole('group', { name: 'Metrics', exact: true }).getByRole('button'), 'no metrics to switch')
      expect(await fits(form), 'the tune form is wider than its panel')
      await shotOf(panel('Tune'), size, 'tune')
      await room(query(TANK, TUNED, 'tuning'))
      await charts('Tuning', 1)
      expect(/AMI chosen on/.test(await text(panel('Tuning'))), 'the winners\' table is missing')
      await shotOf(panel('Tuning'), size, 'tuning')
    })

    await check(size, 'the axes analysis: not run on one lens, run on another with its charts and their exports', async () => {
      await room(query(TANK, VALIDATED, 'axes'))
      expect((await titleOf('Axes')) === 'Axes not run', `the title line reads "${await titleOf('Axes')}"`)
      await seen(panel('Axes').getByRole('button', { name: 'Work out the axes' }), 'no button to work the axes out')
      await shotOf(panel('Axes'), size, 'axes', 1)
      await room(query(OBJECTS, AXES_RUN, 'axes'))
      expect((await titleOf('Axes')) === 'Axes run', `the title line reads "${await titleOf('Axes')}"`)
      await charts('Axes', 4)
      const menus = panel('Axes').getByRole('button', { name: 'Export ▾' })
      await seen(menus, 'the axes charts have fewer than four export menus', 4)
      const file = await exported(menus.first(), 'CSV table')
      expect(file.text.split('\n').length > 2, `the export ${file.name} holds no rows`)
      await shotOf(panel('Axes'), size, 'axes-run')
    })

    await check(size, 'a mass-mean axis: its own group, its results, readings by class of any capture, routing and tokens; the observatory sends it back', async () => {
      await room(query(OBJECTS, AXIS, 'results'))
      await seen(list().getByRole('region', { name: 'Mass-mean axes' }).getByRole('button'), 'the list has no group of mass-mean axes', 2)
      const names = await page.locator('select').nth(1).locator('option').allInnerTexts()
      expect(names.some(name => name.trim().startsWith(AXIS)), 'the top bar\'s lens picker does not list the axis')
      const box = lensBox(AXIS)
      const head = await text(box.locator('header'))
      expect(/mass-mean: \w+ at −1, \w+ at \+1 · \d+ items · token position 1/.test(head), `the header reads "${head.slice(0, 160)}"`)
      expect((await box.getByRole('button', { name: 'Open in the observatory' }).count()) === 0
        && (await box.getByRole('button', { name: 'Rebuild with…' }).count()) === 0, 'an axis offers the observatory or a rebuild')
      expect(/^Results accuracy 0\.\d+ at L\d+/.test(await titleOf('Results')), `the title line reads "${await titleOf('Results')}"`)
      await charts('Results', 2)
      const body = panel('Results')
      await seen(body.locator('label').filter({ hasText: /^capture/ }).locator('select'), 'no capture to read through the axis')
      await seen(body.getByRole('button', { name: /^Work out( again)?$/ }), 'no routing and tokens')
      await shot(size, 'mass-mean-top')
      await shotOf(body, size, 'mass-mean-results')
      await page.goto(`${APP}/rooms/observatory?${query(OBJECTS, AXIS)}`)
      await seen(page.getByText(/is a mass-mean axis: it has no nodes to read/), 'the observatory does not say an axis has no nodes', 1, 15000)
      await page.getByRole('link', { name: 'the lens workshop' }).click()
      await until(() => path() === '/rooms/lens_workshop' && param('lens') === AXIS, 'the observatory\'s link did not lead back to the axis in the workshop')
    })

    await check(size, 'reports: the lens report and the k advisor, the analysts\' test status and its button; none pressed', async () => {
      await room(query(TANK, VALIDATED, 'versions+report'))
      await seen(bench().getByText(/(passed|failed) their tests on \d{4}-\d\d-\d\d/), 'the analysts\' line does not say how their tests went')
      await seen(bench().getByRole('button', { name: `Test them on ${VALIDATED}` }), 'no button to test the analysts')
      const report = panel('Report')
      await seen(report.getByText('LLM-written'), 'the lens\'s written report is not shown', 1, 15000)
      expect(/numbers checked \(\d+\)/.test(await text(report)), 'the report does not say its numbers were checked')
      for (const name of ['Write again', 'Ask']) await seen(report.getByRole('button', { name, exact: true }), `no "${name}" button`) // not pressed
      expect(/k advisor/i.test(await text(panel('k per layer'))), 'the k advisor is not under the versions')
      await shotOf(panel('Report'), size, 'report')
    })

    await check(size, 'a new lens with nodes: Basic, a number typed, the check on the name, Advanced, settings per layer; the preview opens beside the form', async () => {
      await room(query(TANK, VALIDATED))
      await listPanel().getByRole('button', { name: 'New lens', exact: true }).click()
      await address('open', 'build')
      expect((await page.getByRole('radio', { name: 'Nodes per layer' }).getAttribute('aria-checked')) === 'true', 'the form for nodes is not the one shown')
      const form = buildForm()
      for (const name of ['Neighbours', 'Dimensions', 'Min. distance', 'k'])
        await seen(form.getByRole('slider', { name, exact: true }), `no "${name}" slider`)
      await seen(form.getByRole('radiogroup', { name: 'Metric', exact: true }).getByRole('radio'), 'no metric to choose', 2)
      await shotOf(panel('New lens'), size, 'new-lens', 1)
      const name = form.getByRole('textbox', { name: 'Name', exact: true })
      const typed = form.getByRole('textbox', { name: 'Neighbours, typed' })
      await typed.fill('23')
      await typed.press('Enter')
      await until(async () => /n23/.test(await name.inputValue()), async () => `with 23 neighbours typed the name is "${await name.inputValue()}"`)
      await name.fill(VALIDATED)
      await seen(form.getByText('Name: a lens of this name exists.'), 'a taken name is not refused')
      expect(await form.getByRole('button', { name: 'Build', exact: true }).isDisabled(), 'Build is on with a taken name')
      await form.getByRole('button', { name: /^Advanced/ }).click()
      for (const label of ["Each layer's k", 'Source', 'Token position'])
        await seen(form.getByRole('radiogroup', { name: label, exact: true }).getByRole('radio'), `no "${label}" choice`)
      await seen(form.getByRole('group', { name: 'Labels', exact: true }).getByRole('button'), 'fewer than five labels to choose from', 5)
      await seen(form.getByRole('spinbutton', { name: 'Max items' }), 'no Max items')
      await form.getByRole('switch', { name: 'Settings per layer' }).click()
      const rows = form.getByRole('table', { name: 'Settings per layer' })
      await seen(rows.getByRole('spinbutton', { name: /neighbours$/ }), 'the table has fewer than 24 layers', 24)
      expect(await fits(rows.locator('xpath=..')), 'the settings table scrolls sideways')
      await shotOf(panel('New lens'), size, 'advanced', 2)
      await form.getByRole('button', { name: /^Advanced/ }).click()
      await form.getByRole('button', { name: /^Preview a layer/ }).click()
      await address('open', 'build preview')
      const preview = page.getByRole('region', { name: 'Preview one layer' })
      await seen(preview, 'the preview did not open')
      const settings = await form.getByRole('slider', { name: 'Neighbours', exact: true }).first().boundingBox()
      const beside = await preview.boundingBox()
      expect(beside.x > settings.x + settings.width - 4, `the preview is under the settings, not beside them (at ${Math.round(beside.x)} px)`)
      await shotOf(panel('New lens'), size, 'preview-open', 1)
    })

    await check(size, 'Rebuild with…: the form filled in from a lens, its settings per layer in the table, and back to a new lens', async () => {
      await room(query(TANK, TUNED))
      await lensBox(TUNED).getByRole('button', { name: 'Rebuild with…' }).click()
      await address('open', 'build')
      await until(async () => /^New lens ?from ?tank-k5-n15-tuned$/.test(await titleOf('New lens')), async () => `the title line reads "${await titleOf('New lens')}"`)
      const form = buildForm()
      const name = form.getByRole('textbox', { name: 'Name', exact: true })
      await until(async () => (await name.inputValue()) === `${TUNED}-r1`, async () => `the rebuilt lens is named "${await name.inputValue()}"`)
      const rows = form.getByRole('table', { name: 'Settings per layer' })
      await seen(rows.getByRole('spinbutton', { name: /neighbours$/ }), 'a tuned lens\'s start does not show its table', 24)
      const first = await rows.getByRole('spinbutton', { name: /neighbours$/ }).evaluateAll(all => all.map(box => box.value))
      expect(new Set(first).size > 1, 'the table does not hold the tuned settings per layer')
      await shotOf(panel('New lens'), size, 'rebuild', 2)
      await form.getByRole('button', { name: 'a new lens instead' }).click()
      await until(async () => (await titleOf('New lens')) === 'New lens', 'the form still starts from the lens')
    })

    await check(size, 'a new mass-mean axis: one approach shown at a time, the two labels, the name, the check on the labels; nothing built', async () => {
      await room(query(OBJECTS, AXIS, 'build'))
      await seen(buildForm(), 'the form for nodes is not open')
      await page.getByRole('radio', { name: 'One mass-mean axis' }).click()
      await address('open', 'massmean')
      const form = page.getByRole('group', { name: 'Build a mass-mean axis' })
      await seen(form, 'the axis form is not drawn')
      expect((await buildForm().count()) === 0, 'both forms are shown at once')
      const a = form.getByRole('combobox', { name: /^A, at/ })
      const b = form.getByRole('combobox', { name: /^B, at/ })
      expect((await a.locator('option').count()) >= 3, 'fewer than three labels to choose from')
      expect((await form.getByRole('textbox', { name: 'Name', exact: true }).inputValue()).length > 3, 'no name is proposed')
      const kept = await b.inputValue()
      await b.selectOption(await a.inputValue())
      await seen(form.getByText('Choose two different labels'), 'the same label twice is not refused')
      expect(await form.getByRole('button', { name: 'Build', exact: true }).isDisabled(), 'Build is on with one label twice')
      await b.selectOption(kept)
      await shotOf(panel('New lens'), size, 'new-axis', 1)
    })

    await check(size, 'the lens on attention\'s write says its site', async () => {
      await room(query(TANK, ATTENTION))
      const head = await text(lensBox(ATTENTION).locator('header'))
      expect(/attention/i.test(head), `the header reads "${head.slice(0, 220)}"`)
    })
  }

  // The shell's lines for a room, as they stand in this one
  const shell = async (size) => {
    await check(size, 'a `show` command opens the workshop on a lens with chosen panels, from the room and from another', async () => {
      await room(query(TANK, VALIDATED))
      await show({ workspace: 'workshop', session: TANK, lens: TUNED, open: ['tuning', 'versions'] })
      await until(() => path() === '/rooms/lens_workshop' && param('lens') === TUNED && param('open') === 'versions tuning',
        () => `after the command the address is ${page.url().split('/rooms/')[1]}`)
      await until(async () => await isOpen('Tuning') && await isOpen('k per layer'), 'the panels the command named are not open')
      await page.goto(`${APP}/rooms/entrance_hall`)
      await page.getByRole('combobox', { name: 'Jump to a room' }).waitFor({ timeout: 15000 })
      await page.waitForTimeout(1500) // the event stream connects
      await show({ workspace: 'workshop', session: OBJECTS, lens: AXIS, open: 'results' })
      await until(() => path() === '/rooms/lens_workshop' && param('lens') === AXIS && param('open') === 'results',
        () => `from the entrance hall the command led to ${page.url().split('/rooms/')[1]}`)
      await seen(lensBox(AXIS), 'the axis the command named is not on the bench', 1, 15000)
    })

    await check(size, 'the jump box: `lens build` opens the workshop on the new-lens form', async () => {
      await page.goto(`${APP}/rooms/entrance_hall?${query(TANK, VALIDATED)}`)
      const jump = page.getByRole('combobox', { name: 'Jump to a room' })
      await jump.waitFor({ timeout: 15000 })
      await page.waitForTimeout(800)
      await jump.fill('lens build')
      await jump.press('Enter')
      await until(() => path() === '/rooms/lens_workshop' && (param('open') ?? '').split(' ').includes('build'),
        () => `the jump box led to ${page.url().split('/rooms/')[1]}`)
      await seen(buildForm(), 'the new-lens form is not open', 1, 15000)
    })

    await check(size, 'the studies room\'s captures lead to the workshop', async () => {
      await page.goto(`${APP}/rooms/studies_room`)
      await page.getByRole('button', { name: /^Objects, harmful/ }).click({ timeout: 15000 }) // a study with captures in this lake
      const link = page.locator('a[href^="/rooms/lens_workshop?session="]').first()
      await link.waitFor({ timeout: 15000 })
      const href = await link.getAttribute('href')
      await link.click()
      await until(() => path() === '/rooms/lens_workshop' && href.endsWith(encodeURIComponent(param('session') ?? '?')), () => `the link ${href} led to ${page.url()}`)
    })

    await check(size, 'Open in the observatory takes the lens there', async () => {
      await room(query(TANK, VALIDATED))
      await lensBox(VALIDATED).getByRole('button', { name: 'Open in the observatory' }).click()
      await until(() => path() === '/rooms/observatory' && param('lens') === VALIDATED && param('session') === TANK, () => `the button led to ${page.url()}`)
      // the observatory reads the lens's flows and its 3-D view: wait for them, so the backend is free for the next check
      await seen(page.locator('[data-panel][id="charts"] canvas'), 'the observatory did not draw the lens', 2, 30000)
      await page.waitForTimeout(1500)
    })

    await check(size, 'a panel whose request fails says so in its own panel, and the rest of the room stands', async () => {
      const broken = `**/api/sessions/${TANK}/lenses/${VALIDATED}/validation*`
      await page.route(broken, route => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ detail: 'the walk broke this request' }) }))
      try {
        await room(query(TANK, VALIDATED, 'validation+versions'))
        await seen(panel('Validation').locator('p.text-red-600'), 'the failed validation does not say so in its panel')
        await seen(panel('k per layer').getByRole('table', { name: 'k per layer' }).getByRole('spinbutton'), 'the versions panel fell with it', 24)
        await seen(list().getByRole('button'), 'the list fell with it', 6)
      } finally {
        await page.unroute(broken)
      }
    })

    await check(size, 'a lens the capture does not have, and no capture at all, are said plainly', async () => {
      await room(query(TANK, 'no-such-lens'))
      await seen(bench().getByText(/This capture has no lens called "no-such-lens"\./), 'a missing lens is not said')
      await page.goto(`${APP}/rooms/lens_workshop`)
      await seen(page.getByText('Choose a capture in the top bar to see its lenses and make new ones.'), 'nothing is said without a capture', 1, 15000)
    })

    await check(size, 'the list folds to a strip, the bench and its charts take the width, and it opens again', async () => {
      await room(query(TANK, VALIDATED, 'validation'))
      await charts('Validation', 3)
      await page.waitForTimeout(800)
      const width = async locator => (await locator.boundingBox()).width
      const chart = panel('Validation').locator('canvas').first()
      const before = { bench: await width(bench()), chart: await width(chart) }
      await page.getByRole('button', { name: 'Fold Lenses' }).click()
      await until(async () => (await width(bench())) > size.width - 60, async () => `the bench is ${Math.round(await width(bench()))} px of ${size.width} with the list folded`)
      await until(async () => (await width(chart)) > before.chart + 40, async () => `the chart stayed ${Math.round(await width(chart))} px wide (${Math.round(before.chart)} before)`)
      await page.waitForTimeout(500)
      await shot(size, 'list-folded')
      await page.getByRole('button', { name: 'Open Lenses' }).click()
      await seen(list().getByRole('button'), 'the list did not come back', 6)
      await until(async () => Math.abs((await width(chart)) - before.chart) < 12, 'the chart did not come back to its width')
    })

    await check(size, 'the terminal opens under the room and folds again, and the room keeps its panels', async () => {
      await room(query(TANK, VALIDATED, 'versions'))
      const dock = page.locator('[data-panel][id="dock"]')
      const line = page.getByRole('button', { name: /MUD terminal/ })
      await line.click()
      await until(async () => (await dock.boundingBox()).height > 120, 'the terminal did not open')
      expect(await isOpen('k per layer'), 'opening the terminal folded a panel')
      await page.getByRole('button', { name: /MUD terminal/ }).click()
      await until(async () => (await dock.boundingBox()).height < 60, 'the terminal did not fold again')
    })
    if (!ONLY) results.push(`${size.name} | not walked: a visitor's controls are off, and a command sent from the MUD (the MUD is stopped; the page's tests hold a visitor's controls off)`)
  }

  // Jobs started from the room's own forms, on about 100 items of the tank capture. Each check finds
  // what an earlier run left and reads it without starting its job again.
  const latestJob = async () => (await api('/api/jobs')).sort((a, b) => b.id.localeCompare(a.id))[0]
  const busy = async () => (await api('/api/jobs')).some(job => job.state === 'queued' || job.state === 'running')
  const idle = (ms = JOB) => until(async () => !(await busy()), 'a job is still running: run this check again when it is done', ms)
  // waits for what a job leaves, and stops at once if the job failed
  const finished = (test, note, ms = JOB) => until(async () => {
    if (await test()) return true
    const last = await latestJob()
    if (last.state === 'failed') throw new Error(`the ${last.kind} job failed: ${String(last.error).slice(0, 160)}`)
    return false
  }, note, ms)
  const counted = () => seen(page.getByRole('button', { name: /^Jobs \((1 running|0 running, 1 queued)/ }), 'the top bar does not count the job', 1, 15000)
  const typeIn = async (within, label, value) => {
    const box = within.getByRole('textbox', { name: `${label}, typed`, exact: true }).first()
    await box.fill(String(value))
    await box.press('Enter')
  }
  const advanced = async (form) => {
    const button = form.getByRole('button', { name: /^Advanced/ })
    if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click()
  }
  // the build form with its preview, cut to about 100 items, and a preview of L12 with 20 neighbours asked for
  const previewOfL12 = async () => {
    await room(query(TANK, VALIDATED, 'build+preview'))
    const form = buildForm()
    await advanced(form)
    await form.getByRole('spinbutton', { name: 'Max items' }).fill('100')
    const preview = page.getByRole('region', { name: 'Preview one layer' })
    await typeIn(preview, 'Layer', 12)
    await typeIn(preview, 'Neighbours', 20)
    await preview.getByRole('button', { name: 'Preview', exact: true }).click()
    return { form, preview, use: preview.getByRole('button', { name: 'Use for L12', exact: true }) }
  }

  const making = async (size) => {
    await check(size, 'jobs: a one-layer preview from the form on about 100 items, counted in the top bar; held out on request; cancelled from its own line', async () => {
      await idle()
      const { preview, use } = await previewOfL12()
      await counted()
      await finished(async () => (await use.count()) > 0, 'the preview did not come back')
      const said = await text(preview)
      expect(/L12: (9\d|100) items, UMAP \(20 neighbours, 6-D, min distance 0\.1, euclidean\), Ward, k \d+/.test(said), `the preview's line reads "${said.slice(0, 220)}"`)
      expect(/AMI by k \(in-sample\)/.test(said) && /AMI, in-sample/.test(said), 'the preview lacks its scores by axis or by k')
      await seen(preview.locator('canvas'), 'the preview has no 3-D view', 1, 15000)
      const file = await exported(preview.getByRole('button', { name: 'Export ▾' }), 'JSON data')
      expect(JSON.parse(file.text).recipe, `the export ${file.name} carries no recipe`)
      await page.waitForTimeout(1500)
      await shotOf(panel('New lens'), size, 'preview', 2)
      await preview.getByRole('button', { name: 'Hold out', exact: true }).click()
      await finished(async () => (await preview.getByText('AMI / κ, held out').count()) > 0, 'the held-out preview did not come back')
      await preview.getByRole('button', { name: 'Hold out', exact: true }).click()
      await preview.getByRole('button', { name: 'cancel', exact: true }).click({ timeout: 15000 })
      await until(async () => (await latestJob()).state === 'cancelled', async () => `the cancelled preview is ${(await latestJob()).state}`, 30000)
      await idle(30000)
    })

    await check(size, `jobs: ${MADE.lens} built from the form: about 100 items, k 5, one layer's settings from a preview; named in the top bar's list while it runs; opened in the observatory when done, as Build does`, async () => {
      if (!(await lensNamed(MADE.lens))) {
        await idle()
        const { form, use } = await previewOfL12()
        await finished(async () => (await use.count()) > 0, 'the preview did not come back')
        await use.click()
        const rows = form.getByRole('table', { name: 'Settings per layer' })
        const l12 = rows.getByRole('spinbutton', { name: 'L12 neighbours', exact: true })
        await until(async () => (await l12.count()) === 1 && (await l12.inputValue()) === '20', 'the preview\'s settings are not in the row for L12')
        const from = await text(rows.locator('tr').filter({ has: page.getByRole('spinbutton', { name: 'L12 neighbours', exact: true }) }).locator('td').last())
        expect(from === 'preview', `the row for L12 says its settings are from "${from}"`)
        await typeIn(form, 'k', 5)
        await form.getByRole('textbox', { name: 'Name', exact: true }).fill(MADE.lens)
        await shotOf(panel('New lens'), size, 'made-form', 2)
        const started = Date.now()
        await form.getByRole('button', { name: 'Build', exact: true }).click()
        await seen(form.getByText(/^Build (queued|running)/), 'the build shows no progress line', 1, 15000)
        const jobsButton = page.getByRole('button', { name: /^Jobs \(/ })
        await jobsButton.click()
        await seen(page.getByText(new RegExp(` · ${MADE.lens}$`)), 'the top bar\'s list does not name the build', 1, 10000)
        await shot(size, 'jobs')
        await jobsButton.click()
        await finished(() => path() === '/rooms/observatory' && param('lens') === MADE.lens, 'the build is still running: run this check again when it is done')
        results.push(`${size.name} |   (the build took ${Math.round((Date.now() - started) / 1000)} s)`)
        await seen(page.locator('[data-panel][id="charts"] canvas'), 'the observatory did not draw the new lens', 2, 30000)
        await page.waitForTimeout(1500)
      }
      await idle()
      await room(query(TANK, MADE.lens))
      const line = await text(inList(MADE.lens))
      expect(/v\d draft/.test(line), `the new lens's line in the list reads "${line}"`)
      const head = await text(lensBox(MADE.lens).locator('header'))
      expect(/\b100 probes/.test(head) && /settings by hand/.test(head), `the new lens's header reads "${head.slice(0, 240)}"`)
      await lensBox(MADE.lens).getByRole('button', { name: 'Rebuild with…' }).click()
      await advanced(buildForm())
      const kept = buildForm().getByRole('table', { name: 'Settings per layer' }).getByRole('spinbutton', { name: 'L12 neighbours', exact: true })
      await until(async () => (await kept.count()) === 1 && (await kept.inputValue()) === '20', 'the built lens does not carry the preview\'s settings at L12')
      expect((await buildForm().getByRole('spinbutton', { name: 'Max items' }).inputValue()) === '100', 'a rebuild does not start from the lens\'s 100 items')
      await shot(size, 'made-lens')
    })

    await check(size, `jobs: Validate on ${MADE.lens}; its line in the list, its badges and its Validation panel follow by themselves`, async () => {
      const before = await lensNamed(MADE.lens)
      expect(before, `${MADE.lens} is not built`)
      await idle()
      await room(query(TANK, MADE.lens, 'validation'))
      if (!before.validation) {
        expect((await titleOf('Validation')) === 'Validation not validated', `the title line reads "${await titleOf('Validation')}"`)
        const started = Date.now()
        await lensBox(MADE.lens).getByRole('button', { name: 'Validate', exact: true }).click()
        await seen(lensBox(MADE.lens).getByText(/^Validation (queued|running)/), 'the validation shows no progress line', 1, 15000)
        await finished(async () => /^Validation κ/.test(await titleOf('Validation')), 'the validation is still running: run this check again when it is done')
        results.push(`${size.name} |   (the validation took ${Math.round((Date.now() - started) / 1000)} s)`)
      }
      await until(async () => /κ 0\.\d+ at L\d+/.test(await text(inList(MADE.lens))), async () => `the list's line reads "${await text(inList(MADE.lens))}"`)
      await seen(lensBox(MADE.lens).getByRole('button', { name: 'Validate again', exact: true }), 'the badges do not offer to validate again')
      await charts('Validation', 3)
      await shotOf(panel('Validation'), size, 'made-validation', 1)
    })
  }

  const finishing = async (size) => {
    await check(size, `jobs: a new version of ${MADE.lens} cut from a click on the k profile; Save is offered and not pressed`, async () => {
      const before = await lensNamed(MADE.lens)
      expect(before && before.validation, `${MADE.lens} is not validated`)
      await room(query(TANK, MADE.lens, 'versions'))
      const body = panel('k per layer')
      if ((before.versions?.length ?? 1) < 2) {
        const profile = body.getByRole('img', { name: /The k profile/ }).locator('canvas').first()
        await profile.waitFor({ timeout: 15000 })
        await page.waitForTimeout(800)
        const l10 = body.getByRole('spinbutton', { name: 'k at L10', exact: true })
        const next = (await l10.inputValue()) === '7' ? 6 : 7
        const spot = profileSpot(await profile.boundingBox(), 10, next)
        await page.mouse.click(spot.x, spot.y)
        await until(async () => (await l10.inputValue()) === String(next), async () => `a click on the profile at L10, k ${next} left L10 at k ${await l10.inputValue()}`)
        await body.getByRole('button', { name: 'Cut a new version with these k' }).click()
        await until(async () => /v2 draft · 2 versions/.test(await titleOf('k per layer')), async () => `after the cut the title line reads "${await titleOf('k per layer')}"`, 30000)
        const now = panel('k per layer').getByRole('spinbutton', { name: 'k at L10', exact: true })
        await until(async () => (await now.count()) === 1 && (await now.inputValue()) === String(next), 'the new version does not hold the k set on the profile')
      }
      expect(/v2 draft · 2 versions/.test(await titleOf('k per layer')), `the title line reads "${await titleOf('k per layer')}"`)
      expect(/v2 draft/.test(await text(inList(MADE.lens))), `the list's line reads "${await text(inList(MADE.lens))}"`)
      await seen(panel('k per layer').getByRole('button', { name: 'Save v2', exact: true }), 'the new version has no Save button') // never pressed: a save starts the analysts
      await shotOf(panel('k per layer'), size, 'made-versions', 1)
    })

    await check(size, `jobs: the smallest search from ${MADE.lens}: one setting, one test draw; ${MADE.tuned} comes onto the bench with its search open`, async () => {
      expect(await lensNamed(MADE.lens), `${MADE.lens} is not built`)
      if (!(await lensNamed(MADE.tuned))) {
        await idle()
        await room(query(TANK, MADE.lens, 'tune'))
        const form = page.getByRole('group', { name: `Tune ${MADE.lens}`, exact: true })
        expect((await form.getByRole('textbox', { name: 'Name', exact: true }).inputValue()) === MADE.tuned, 'the proposed name is not the lens\'s with -tuned')
        await advanced(form)
        for (const [group, values] of [['Neighbours', ['5', '50']], ['Dimensions', ['3', '12']]])
          for (const value of values) await form.getByRole('group', { name: group, exact: true }).getByRole('button', { name: value, exact: true }).click()
        await typeIn(form, 'Test draws', 1)
        const estimate = () => text(form.getByText(/settings × \d+ layers/))
        await until(async () => /^1 settings × 24 layers × 5 folds × 1 test draws: about 1 min to search/.test(await estimate()), async () => `the estimate reads "${await estimate()}"`)
        await shotOf(panel('Tune'), size, 'made-tune', 1)
        const started = Date.now()
        await form.getByRole('button', { name: 'Tune', exact: true }).click()
        await seen(form.getByText(/^Tuning (queued|running)/), 'the search shows no progress line', 1, 15000)
        await finished(() => param('lens') === MADE.tuned, 'the search is still running: run this check again when it is done', SEARCH)
        results.push(`${size.name} |   (the search, the tuned lens's build and its validation took ${Math.round((Date.now() - started) / 1000)} s)`)
        await until(async () => await isOpen('Tuning') && !(param('open') ?? '').split(' ').includes('tune'), 'the tuned lens did not come with its search open and the form folded')
      }
      await idle()
      await room(query(TANK, MADE.tuned, 'tuning'))
      expect(/^Tuning test AMI (0\.\d+|\?) at L\d+ \(k \d+\)/.test(await titleOf('Tuning')), `the title line reads "${await titleOf('Tuning')}"`)
      expect(/tuned: test AMI/.test(await text(lensBox(MADE.tuned).locator('header'))), 'the tuned badge is missing')
      expect(/· tuned$/.test(await text(inList(MADE.tuned))), `the list's line reads "${await text(inList(MADE.tuned))}"`)
      await charts('Tuning', 1)
      await shotOf(panel('Tuning'), size, 'made-tuning', 1)
      await listPanel().getByRole('button', { name: 'Compare', exact: true }).click()
      await charts('Compare lenses', 1)
      await shotOf(panel('Compare lenses'), size, 'made-compare', 1)
    })

    await check(size, `jobs: the axes analysis worked out on ${MADE.lens}`, async () => {
      const before = await lensNamed(MADE.lens)
      expect(before && before.validation, `${MADE.lens} is not validated`)
      await idle()
      await room(query(TANK, MADE.lens, 'axes'))
      if ((await titleOf('Axes')) !== 'Axes run') {
        const started = Date.now()
        await panel('Axes').getByRole('button', { name: 'Work out the axes' }).click()
        await counted()
        await finished(async () => (await titleOf('Axes')) === 'Axes run', 'the axes analysis is still running: run this check again when it is done')
        results.push(`${size.name} |   (the axes analysis took ${Math.round((Date.now() - started) / 1000)} s)`)
      }
      await charts('Axes', 4)
      await shotOf(panel('Axes'), size, 'made-axes')
    })

    await check(size, `jobs: the mass-mean axis ${MADE.axis} built from the form; it comes onto the bench with its results open, and the form stays for the next`, async () => {
      if (!(await lensNamed(MADE.axis))) {
        await idle()
        await room(query(TANK, MADE.lens, 'massmean'))
        const form = page.getByRole('group', { name: 'Build a mass-mean axis' })
        await form.getByRole('combobox', { name: /^A, at/ }).selectOption('aquarium')
        await form.getByRole('combobox', { name: /^B, at/ }).selectOption('vehicle')
        await form.getByRole('textbox', { name: 'Name', exact: true }).fill(MADE.axis)
        await shotOf(panel('New lens'), size, 'made-axis-form', 1)
        await form.getByRole('button', { name: 'Build', exact: true }).click()
        await finished(() => param('lens') === MADE.axis, 'the axis is still being built: run this check again when it is done')
        await address('open', 'massmean results')
        await seen(page.getByRole('group', { name: 'Build a mass-mean axis' }), 'the form went away with the build')
      }
      await idle()
      await room(query(TANK, MADE.axis, 'results'))
      await seen(list().getByRole('region', { name: 'Mass-mean axes' }).getByRole('button'), 'the tank capture\'s list has no group of mass-mean axes')
      const head = await text(lensBox(MADE.axis).locator('header'))
      expect(/mass-mean: aquarium at −1, vehicle at \+1 · \d+ items/.test(head), `the axis's header reads "${head.slice(0, 200)}"`)
      expect(/^Results accuracy 0\.\d+ at L\d+/.test(await titleOf('Results')), `the title line reads "${await titleOf('Results')}"`)
      await charts('Results', 2)
      await shot(size, 'made-axis')
    })
  }

  // The layers at a glance: a lens with nodes as one small flat plot per layer. Nothing is started.
  const plots = () => bench().getByRole('img', { name: /^The layers at a glance/ })
  const FOOT = 14 // the room under each plot of a validated lens, for its held-out score
  // What is drawn in each plot, read from the chart's canvas in the grid the app lays (utils/layerGlance.ts):
  // how many pixels hold ink, how many of those the grey of a value not shown, a spot with a point on it,
  // and how much ink the line under the plot holds (`foot` is that line's room: none on a lens not validated)
  // (the first canvas is the chart's; over a point the chart library lays a second one for the point it lights)
  const drawnPlots = (foot = FOOT) => plots().locator('canvas').first().evaluate((canvas, { gap, head, foot, least, most }) => {
    const at = canvas.getBoundingClientRect()
    const ratio = canvas.width / at.width
    const rows = Math.ceil(24 / Math.floor((at.width + gap) / (least + gap)))
    const columns = Math.ceil(24 / rows)
    const cell = Math.min(most, Math.floor((at.width - gap * (columns - 1)) / columns))
    const context = canvas.getContext('2d')
    const cells = []
    for (let i = 0; i < 24; i++) {
      const left = (i % columns) * (cell + gap) + 2
      const top = Math.floor(i / columns) * (cell + head + foot + gap) + head + 2
      const size = Math.round((cell - 4) * ratio)
      const { data } = context.getImageData(Math.round(left * ratio), Math.round(top * ratio), size, size)
      let inked = 0
      let muted = 0
      let spot = null
      for (let p = 0; p < data.length; p += 4) {
        const [r, g, b] = [data[p], data[p + 1], data[p + 2]]
        if (r > 244 && g > 244 && b > 244) continue
        inked++
        const grey = Math.abs(r - g) < 8 && Math.abs(g - b) < 8 && r > 200
        if (grey) muted++
        else if (!spot && Math.max(r, g, b) - Math.min(r, g, b) > 60) {
          const pixel = p / 4
          spot = { x: at.x + left + (pixel % size) / ratio, y: at.y + top + Math.floor(pixel / size) / ratio }
        }
      }
      let under = 0
      if (foot) {
        const line = context.getImageData(Math.round(left * ratio), Math.round((top + cell) * ratio), size, Math.round((foot - 2) * ratio)).data
        for (let p = 0; p < line.length; p += 4) if (line[p] < 200 && line[p + 3] > 0) under++
      }
      cells.push({ inked, muted, spot, under })
    }
    return { rows, columns, cell, height: at.height, cells }
  }, { gap: 8, head: 16, foot, least: 110, most: 190 })
  const colouredBy = what => until(async () => new RegExp(`coloured by ${what}$`).test(await plots().getAttribute('aria-label') ?? ''),
    async () => `the plots say: ${await plots().getAttribute('aria-label')}`)

  const glance = async (size) => {
    await check(size, 'the layers at a glance: a flat plot for each of the 24 layers, three rows of eight, points in every one, coloured by node', async () => {
      await room(query(TANK, VALIDATED, 'layers'))
      expect(/^Layers at a glance 24 flat plots$/.test(await titleOf('Layers at a glance')), `the title line reads "${await titleOf('Layers at a glance')}"`)
      await charts('Layers at a glance', 1)
      await colouredBy('node')
      await page.waitForTimeout(600)
      const drawn = await drawnPlots()
      expect(drawn.rows === 3 && drawn.columns === 8, `${drawn.rows} rows of ${drawn.columns}`)
      expect(Math.abs(drawn.height - (3 * (drawn.cell + 16 + FOOT) + 16)) <= 1, `the chart is ${drawn.height} px tall for plots of ${drawn.cell}`)
      const empty = drawn.cells.flatMap((cell, layer) => (cell.inked < 300 ? [`L${layer}`] : []))
      expect(!empty.length, `nearly nothing is drawn at ${empty.join(', ')}`)
      const note = await text(panel('Layers at a glance').getByText(/^Each layer on its own two main directions/))
      expect(/keeps \(\d+–\d+%\)/.test(note) && /are not measures\./.test(note), `the note reads "${note}"`)
      expect(await fits(bench()), 'the bench scrolls sideways')
      await shotOf(panel('Layers at a glance'), size, 'glance-node', 1)
    })

    await check(size, 'the layers at a glance: by item on the colour axis, chosen in the panel and kept in the address; a value shown alone from the legend', async () => {
      await room(query(TANK, VALIDATED, 'layers'))
      await charts('Layers at a glance', 1)
      const body = panel('Layers at a glance')
      await body.getByRole('radio', { name: 'item' }).click()
      await colouredBy('label')
      await shotOf(body, size, 'glance-item', 1)
      const axis = body.getByRole('combobox', { name: /Axis/ })
      await axis.selectOption('register')
      await address('color', 'register')
      await colouredBy('register')
      await seen(body.getByText('Colour: register'), 'the legend does not name the axis chosen')
      await shotOf(body, size, 'glance-register', 1)
      await axis.selectOption('label')
      await address('color', '')
      await body.getByRole('button', { name: /septic/ }).click()
      await address('only', 'septic')
      await until(async () => (await drawnPlots()).cells.every(cell => cell.muted > cell.inked / 3),
        'with one value alone, the other values are not greyed in every plot')
      await shotOf(body, size, 'glance-only', 1)
      await body.getByRole('button', { name: /septic/ }).click()
      await address('only', '')
      await until(async () => (await drawnPlots()).cells.every(cell => cell.muted < cell.inked / 3), 'the other values stay greyed')
    })

    await check(size, 'the layers at a glance: a hover names the item, its layer, its node and its designed values', async () => {
      await room(query(TANK, VALIDATED, 'layers'))
      await charts('Layers at a glance', 1)
      await colouredBy('node')
      await page.waitForTimeout(600)
      await plots().evaluate(el => el.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(400)
      const { spot } = (await drawnPlots()).cells[12]
      expect(spot, 'no point is drawn at L12')
      await page.mouse.move(spot.x + 1, spot.y + 1)
      const tip = plots().locator('div').filter({ hasText: /L12 · node C\d/ }).last()
      await seen(tip, 'no hover box names a point of L12 and its node')
      const said = await text(tip)
      expect(/^\w+ · \S+ L12 · node C\d \w+: \w+ · \w+: \w+$/.test(said), `the hover reads "${said}"`)
      await page.mouse.move(5, 5)
    })

    await check(size, "the layers at a glance: on a validated lens each plot has its layer's held-out score under it, the validation's own number, on the colour axis; a lens not validated has none", async () => {
      await room(query(TANK, VALIDATED, 'layers'))
      await charts('Layers at a glance', 1)
      await colouredBy('node')
      const body = panel('Layers at a glance')
      const validation = await api(`/api/sessions/${TANK}/lenses/${VALIDATED}/validation`)
      const scored = axis => Array.from({ length: 24 }, (_, layer) => validation.layers[layer]['5'].heldout[axis].kappa)
      const menu = body.getByRole('button', { name: 'Export ▾' })
      const differs = (saved, axis) => saved.layers.flatMap(({ layer, heldout_kappa }) =>
        (heldout_kappa === scored(axis)[layer] ? [] : [`L${layer}: ${heldout_kappa}, the validation's ${scored(axis)[layer]}`]))
      await until(async () => /Under each plot: how well the layer's nodes match label on held-out items/.test(await text(body)),
        'no line says what the numbers under the plots are')
      await page.waitForTimeout(600)
      const drawn = await drawnPlots()
      const bare = drawn.cells.flatMap((cell, layer) => (cell.under < 40 ? [`L${layer}`] : []))
      expect(!bare.length, `nothing is written under the plot at ${bare.join(', ')}`)
      const onLabel = JSON.parse((await exported(menu, 'JSON data')).text)
      expect(!differs(onLabel, 'label').length, `on label: ${differs(onLabel, 'label').slice(0, 3).join('; ')}`)
      expect(/match label on held-out items/.test(onLabel.recipe.heldout ?? ''), `the recipe says of the scores: "${onLabel.recipe.heldout}"`)
      await body.getByRole('combobox', { name: /Axis/ }).selectOption('register')
      await until(async () => /match register on held-out items/.test(await text(body)), 'the line under the plots does not follow the colour axis')
      const onRegister = JSON.parse((await exported(menu, 'JSON data')).text)
      expect(!differs(onRegister, 'register').length, `on register: ${differs(onRegister, 'register').slice(0, 3).join('; ')}`)
      expect(scored('label').join() !== scored('register').join(), 'the two axes score the same, so the check cannot tell them apart')
      await shotOf(body, size, 'glance-scores-register', 1)
      // a lens that is not validated: no line under its plots, and the chart as tall as it was
      await room(query(TANK, ATTENTION, 'layers'))
      await charts('Layers at a glance', 1)
      await colouredBy('node')
      await page.waitForTimeout(600)
      const plain = await drawnPlots(0)
      expect(Math.abs(plain.height - (3 * (plain.cell + 16) + 16)) <= 1, `a lens not validated: the chart is ${plain.height} px tall for plots of ${plain.cell}`)
      expect(!/Under each plot/.test(await text(panel('Layers at a glance'))), 'a lens not validated says it has scores under its plots')
      const saved = JSON.parse((await exported(panel('Layers at a glance').getByRole('button', { name: 'Export ▾' }), 'JSON data')).text)
      expect(saved.layers.every(layer => !('heldout_kappa' in layer)), 'a lens not validated saves held-out scores')
    })

    await check(size, "the layers at a glance: a click on a point opens the observatory at the point's node, the layer before it first in view; Back returns to the room as it was", async () => {
      await page.mouse.move(5, 5)
      await room(`${query(TANK, VALIDATED, 'layers')}&color=register`)
      await charts('Layers at a glance', 1)
      await panel('Layers at a glance').getByRole('radio', { name: 'item' }).click() // each point in its own colour, so one is found by its colour
      await colouredBy('register')
      await page.waitForTimeout(600)
      await plots().evaluate(el => el.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(400)
      expect(/A click on a point opens the lens in the observatory/.test(await text(panel('Layers at a glance'))), 'nothing says a click on a point does something')
      const { spot } = (await drawnPlots()).cells[12]
      expect(spot, 'no point is drawn at L12')
      await page.mouse.move(spot.x + 1, spot.y + 1)
      const tip = plots().locator('div').filter({ hasText: /L12 · node C\d/ }).last()
      await seen(tip, 'no hover box names a point of L12 and its node')
      const node = /L12 · node C(\d)/.exec(await text(tip))[1]
      const pointer = await plots().locator('canvas').first().evaluate(canvas => getComputedStyle(canvas).cursor)
      expect(pointer === 'pointer', `over a point the pointer is "${pointer}"`)
      await page.mouse.click(spot.x + 1, spot.y + 1)
      await until(() => path() === '/rooms/observatory', () => `after the click the page is ${path()}`)
      expect(param('lens') === VALIDATED && param('layer') === '11' && param('sel') === `L12C${node}` && param('color') === 'register',
        `the observatory opened at ${page.url().split('?')[1]}, for node C${node} of L12`)
      await seen(page.getByText(`Members of L12C${node}`), `the observatory does not list the members of L12C${node}`, 1, 30000)
      await page.waitForTimeout(1500)
      await shot(size, 'glance-click')
      await page.goBack()
      await until(() => path() === '/rooms/lens_workshop' && param('open') === 'layers', () => `Back leads to ${page.url().split('/rooms/')[1]}`)
      await charts('Layers at a glance', 1)
      await page.mouse.move(5, 5)
    })

    await check(size, 'the layers at a glance: exports the picture, and a row per item and layer with its node and where it is drawn', async () => {
      await room(query(TANK, VALIDATED, 'layers'))
      await charts('Layers at a glance', 1)
      await colouredBy('node')
      const menu = panel('Layers at a glance').getByRole('button', { name: 'Export ▾' })
      const csv = await exported(menu, 'CSV table')
      expect(csv.name === `${TANK}_${VALIDATED}_layers_node.csv`, `the table is saved as ${csv.name}`)
      const lines = csv.text.trim().split('\n')
      expect(/^# recipe: .*the layers at a glance.*two main directions/.test(lines[0]), `the table's first line reads "${lines[0].slice(0, 160)}"`)
      expect(lines[1].startsWith('layer,item,label,node,x,y'), `the table's columns are ${lines[1]}`)
      expect(lines.length - 2 === 499 * 24, `${lines.length - 2} rows for 499 items at 24 layers`)
      const json = JSON.parse((await exported(menu, 'JSON data')).text)
      expect(json.layers.length === 24 && json.layers.every(layer => layer.k === 5 && layer.share > 0.5 && layer.share <= 1),
        `the layers saved: ${JSON.stringify(json.layers.slice(0, 3))}`)
      expect(json.recipe.lens === VALIDATED && json.recipe.version === 'v1' && json.recipe.colour_by === 'node', `the recipe: ${JSON.stringify(json.recipe).slice(0, 200)}`)
      const picture = await exported(menu, 'PNG image')
      expect(picture.name === `${TANK}_${VALIDATED}_layers_node.png` && picture.text.includes('the layers at a glance'), `the picture is saved as ${picture.name}`)
    })

    await check(size, `the layers at a glance: the plots follow the lens's current version (${MADE.lens}, whose second version sets its own k at one layer)`, async () => {
      const made = await lensNamed(MADE.lens)
      expect(made && made.current !== 'v1', `${MADE.lens} has no second version yet: run this check after the jobs' part`)
      await room(query(TANK, MADE.lens, 'layers'))
      await charts('Layers at a glance', 1)
      const saved = JSON.parse((await exported(panel('Layers at a glance').getByRole('button', { name: 'Export ▾' }), 'JSON data')).text)
      expect(saved.recipe.version === made.current, `the plots are of ${saved.recipe.version}, the lens is at ${made.current}`)
      const wrong = saved.layers.flatMap(({ layer, k }, li) => {
        const nodes = new Set(saved.rows.filter(row => row.layer === layer).map(row => row.node)).size
        return k === made.k_per_layer[li] && nodes === k ? [] : [`L${layer}: k ${k}, ${nodes} nodes, the version's k ${made.k_per_layer[li]}`]
      })
      expect(!wrong.length, wrong.join('; '))
      expect(new Set(made.k_per_layer).size > 1, `${made.current} of ${MADE.lens} has one k at every layer`)
    })

    await check(size, 'the layers at a glance: a mass-mean axis and a legacy schema have no such section; a `show` command opens it on a lens and a colour axis', async () => {
      await room(query(OBJECTS, AXIS, 'layers'))
      await seen(lensBox(AXIS), 'the axis is not on the bench', 1, 15000)
      expect((await trigger('Layers at a glance').count()) === 0, 'a mass-mean axis is offered flat plots of nodes it does not have')
      await room(query(TANK, LEGACY, 'layers', true))
      await seen(lensBox(LEGACY), 'the legacy schema is not on the bench', 1, 15000)
      expect((await trigger('Layers at a glance').count()) === 0, 'a legacy schema shows the section')
      await show({ workspace: 'workshop', session: TANK, lens: TUNED, open: ['layers'], color: 'register' })
      await until(() => param('lens') === TUNED && param('open') === 'layers' && param('color') === 'register',
        () => `after the command the address is ${page.url().split('/rooms/')[1]}`)
      await charts('Layers at a glance', 1)
      await seen(panel('Layers at a glance').getByText('Colour: register'), 'the legend is not on the axis the command named')
      await until(async () => /match register on held-out items.*This lens was tuned.*its tuning's test scores are the honest ones\./.test(await text(panel('Layers at a glance'))),
        "a tuned lens's scores do not say that its own validation reuses items that chose its settings")
      await page.waitForTimeout(600)
      await shotOf(panel('Layers at a glance'), size, 'glance-tuned', 1)
    })

    await check(size, "picture: the observatory's 3-D view of the same lens, to set beside its flat plots", async () => {
      await page.goto(`${APP}/rooms/observatory?${query(TANK, VALIDATED)}&fill=d3&zoom=24`)
      await seen(page.locator('canvas'), 'the 3-D view is not drawn', 1, 30000)
      await page.waitForTimeout(3500)
      await shot(size, 'glance-3d')
    })
  }

  // The new kinds of lens (docs/plans/new-app-step-7.md, Part B, step B4): the form builds any reduction
  // with any grouping, one of each in view at a time, and whatever reads a lens says its own kind. Its
  // jobs leave three more small lenses on the tank capture, once.
  const KINDS = { lens: 'walk-pca-kmeans', tuned: 'walk-pca-kmeans-tuned', plain: 'walk-pca-ward' }
  const choices = (within, group) => within.getByRole('radiogroup', { name: group, exact: true })
  const pick = (within, group, name) => choices(within, group).getByRole('radio', { name, exact: true }).click()
  const chosenIn = (within, group) => text(choices(within, group).locator('[role="radio"][aria-checked="true"]'))
  const typedValue = (within, label) => within.getByRole('textbox', { name: `${label}, typed`, exact: true }).first().inputValue()
  const halves = form => ({ reduction: form.getByRole('region', { name: 'Reduction', exact: true }), grouping: form.getByRole('region', { name: 'Grouping', exact: true }) })
  const approach = async form => `${await chosenIn(form, 'Reduction')} with ${await chosenIn(form, 'Grouping')}`
  // a lens built from the form on PCA with 20 components, k 5 and about 100 items, with the grouping given
  const buildOnPca = async (size, name, grouping, part) => {
    await idle()
    await room(query(TANK, VALIDATED, 'build'))
    const form = buildForm()
    const half = halves(form)
    await pick(form, 'Reduction', 'PCA')
    await typeIn(half.reduction, 'Components', 20)
    await pick(form, 'Grouping', grouping)
    await typeIn(half.grouping, 'k', 5)
    await advanced(form)
    await form.getByRole('spinbutton', { name: 'Max items' }).fill('100')
    await form.getByRole('textbox', { name: 'Name', exact: true }).fill(name)
    await shotOf(panel('New lens'), size, part, 2)
    const started = Date.now()
    await form.getByRole('button', { name: 'Build', exact: true }).click()
    await seen(form.getByText(/^Build (queued|running)/), 'the build shows no progress line', 1, 15000)
    await finished(() => path() === '/rooms/observatory' && param('lens') === name, 'the build is still running: run this check again when it is done')
    results.push(`${size.name} |   (the build of ${name} took ${Math.round((Date.now() - started) / 1000)} s)`)
    await seen(page.locator('[data-panel][id="charts"] canvas'), 'the observatory did not draw the new lens', 2, 30000)
    await page.waitForTimeout(1500)
  }
  // the room on a lens's validation, run from its Validate button when it has none
  const validated = async (size, name) => {
    const before = await lensNamed(name)
    expect(before, `${name} is not built`)
    await idle()
    await room(query(TANK, name, 'validation'))
    if (!before.validation) {
      const started = Date.now()
      await lensBox(name).getByRole('button', { name: 'Validate', exact: true }).click()
      await seen(lensBox(name).getByText(/^Validation (queued|running)/), 'the validation shows no progress line', 1, 15000)
      await finished(async () => /^Validation κ/.test(await titleOf('Validation')), 'the validation is still running: run this check again when it is done')
      results.push(`${size.name} |   (the validation of ${name} took ${Math.round((Date.now() - started) / 1000)} s)`)
    }
    await charts('Validation', 3)
    return panel('Validation')
  }
  // the figure the validation's third chart, the lens against raw space, says it is in its export
  const versusFigure = async body => JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }).nth(2), 'JSON data')).text).recipe?.figure

  const kindsForm = async (size) => {
    await check(size, "the list says each lens's kind beside its name, whole, and no line under a name is cut short", async () => {
      await room(query(TANK, VALIDATED))
      const lenses = await list().getByRole('region', { name: 'Lenses with nodes' }).getByRole('button').evaluateAll(all => all.map(button => {
        const cut = el => !!el && el.scrollWidth > el.clientWidth
        const kind = button.querySelector('[data-kind]')
        const line = button.lastElementChild
        return { name: button.querySelector('span[title]').textContent, kind: kind?.textContent ?? '', kindCut: cut(kind), line: line.textContent, lineCut: cut(line) }
      }))
      const unnamed = lenses.filter(lens => !/^(UMAP|PCA), (Ward|Spectral|K-means)$/.test(lens.kind))
      expect(lenses.length >= 6 && !unnamed.length, `lenses without a kind: ${unnamed.map(lens => `${lens.name} "${lens.kind}"`).join(', ')}`)
      const cut = lenses.filter(lens => lens.kindCut || lens.lineCut)
      expect(!cut.length, `cut short: ${cut.map(lens => `${lens.name}: ${lens.kindCut ? lens.kind : lens.line}`).join(' | ')}`)
      expect((await list().getByRole('region', { name: 'Mass-mean axes' }).locator('[data-kind]').count()) === 0, 'a mass-mean axis is given a kind of lens with nodes')
      await shot(size, 'kinds-list')
    })

    await check(size, 'a new lens: one reduction and one grouping in view at a time, each keeping its settings; a grouping without a tree stops k at 20 and offers no levels; Spectral asks for its graph', async () => {
      await room(query(TANK, VALIDATED, 'build'))
      const form = buildForm()
      const { reduction, grouping } = halves(form)
      const name = form.getByRole('textbox', { name: 'Name', exact: true })
      const named = pattern => until(async () => pattern.test(await name.inputValue()), async () => `the proposed name is "${await name.inputValue()}", not like ${pattern}`)
      expect((await approach(form)) === 'UMAP with Ward', `the form starts on ${await approach(form)}`)
      const ofWard = await text(grouping.locator('p').first())
      await typeIn(reduction, 'Neighbours', 23)
      await named(/-n23$/)
      await pick(form, 'Reduction', 'PCA')
      await seen(reduction.getByRole('slider', { name: 'Components', exact: true }), 'PCA shows no Components slider')
      await gone(reduction.getByRole('slider', { name: 'Neighbours', exact: true }), "UMAP's sliders stay in view with PCA")
      await gone(form.getByRole('radiogroup', { name: 'Metric', exact: true }), "UMAP's metric stays in view with PCA")
      await named(/-pca50$/)
      await typeIn(reduction, 'Components', 20)
      await named(/-pca20$/)
      await pick(form, 'Grouping', 'K-means')
      await named(/-pca20-kmeans$/)
      expect((await text(grouping.locator('p').first())) !== ofWard, 'K-means says of itself what Ward does')
      await typeIn(grouping, 'k', 35)
      await until(async () => (await typedValue(grouping, 'k')) === '20', async () => `with K-means, a k of 35 typed stays at "${await typedValue(grouping, 'k')}"`)
      await shotOf(panel('New lens'), size, 'kinds-form', 1)
      await advanced(form)
      const byK = async () => (await choices(form, "Each layer's k").getByRole('radio').allTextContents()).map(label => label.trim())
      expect((await byK()).length >= 3 && !(await byK()).includes('by levels'), `K-means offers: ${(await byK()).join(', ')}`)
      await form.getByRole('switch', { name: 'Settings per layer' }).click()
      const rows = form.getByRole('table', { name: 'Settings per layer' })
      await seen(rows.getByRole('spinbutton', { name: /components$/ }), "the table lacks PCA's column for the 24 layers", 24)
      expect((await rows.getByRole('spinbutton', { name: /neighbours$/ }).count()) === 0, "the table keeps UMAP's columns with PCA in view")
      expect(await fits(rows.locator('xpath=..')), 'the settings table scrolls sideways')
      await shotOf(panel('New lens'), size, 'kinds-form-advanced', 2)
      await form.getByRole('switch', { name: 'Settings per layer' }).click()
      await pick(form, 'Grouping', 'Spectral')
      await seen(grouping.getByRole('slider', { name: 'Graph', exact: true }), 'Spectral does not ask for its graph')
      await named(/-pca20-spectral$/)
      await shotOf(panel('New lens'), size, 'kinds-form-spectral', 1)
      await pick(form, 'Grouping', 'Ward')
      await gone(grouping.getByRole('slider', { name: 'Graph', exact: true }), "Spectral's graph stays in view with Ward")
      expect((await byK()).includes('by levels'), `Ward offers: ${(await byK()).join(', ')}`)
      await pick(form, 'Reduction', 'UMAP')
      await until(async () => (await typedValue(reduction, 'Neighbours')) === '23', "UMAP's 23 neighbours were not kept while PCA was in view")
      await pick(form, 'Reduction', 'PCA')
      await until(async () => (await typedValue(reduction, 'Components')) === '20', "PCA's 20 components were not kept while UMAP was in view")
      expect(await fits(bench()), 'the bench scrolls sideways')
    })
  }

  const kindsMaking = async (size) => {
    await check(size, 'jobs: a one-layer preview on PCA with K-means, tried in the preview without touching the form; "Use for L12, on PCA with K-means" then switches the form', async () => {
      await idle()
      await room(query(TANK, VALIDATED, 'build+preview'))
      const form = buildForm()
      await advanced(form)
      await form.getByRole('spinbutton', { name: 'Max items' }).fill('100')
      const preview = page.getByRole('region', { name: 'Preview one layer' })
      await typeIn(preview, 'Layer', 12)
      await pick(preview, 'Try', 'PCA')
      await pick(preview, 'with', 'K-means')
      await typeIn(preview, 'Components', 20)
      expect((await approach(form)) === 'UMAP with Ward', `trying another approach in the preview left the form on ${await approach(form)}`)
      await preview.getByRole('button', { name: 'Preview', exact: true }).click()
      const use = preview.getByRole('button', { name: 'Use for L12, on PCA with K-means', exact: true })
      await finished(async () => (await use.count()) > 0, 'the preview did not come back')
      const said = await text(preview)
      expect(/L12: (9\d|100) items, PCA \(20 components\), K-means, k \d+/.test(said), `the preview's line reads "${said.slice(0, 260)}"`)
      await seen(preview.locator('canvas'), 'the preview has no 3-D view', 1, 15000)
      await page.waitForTimeout(1500)
      await shotOf(panel('New lens'), size, 'kinds-preview', 2)
      await use.click()
      await until(async () => (await approach(form)) === 'PCA with K-means', async () => `after "Use for L12" the form is on ${await approach(form)}`)
      const l12 = form.getByRole('table', { name: 'Settings per layer' }).getByRole('spinbutton', { name: 'L12 components', exact: true })
      await until(async () => (await l12.count()) === 1 && (await l12.inputValue()) === '20', "the preview's settings are not in the row for L12")
      await idle(30000)
    })

    await check(size, `jobs: ${KINDS.lens} built from the form: PCA with 20 components, K-means, k 5, about 100 items; opened in the observatory when done`, async () => {
      if (!(await lensNamed(KINDS.lens))) await buildOnPca(size, KINDS.lens, 'K-means', 'kinds-made-form')
      await idle()
      const made = await lensNamed(KINDS.lens)
      expect(made.settings.reduction === 'pca' && made.settings.components === 20 && made.settings.grouping === 'kmeans',
        `the lens was built with ${JSON.stringify(made.settings).slice(0, 200)}`)
      expect(made.answers.nodes && made.answers.versions.k_max === 20 && made.answers.versions.levels === false, `the lens answers ${JSON.stringify(made.answers)}`)
      await room(query(TANK, KINDS.lens))
      const line = await text(inList(KINDS.lens))
      expect(/PCA, K-means v\d draft/.test(line), `the new lens's line in the list reads "${line}"`)
      const head = await text(lensBox(KINDS.lens).locator('header'))
      // (a later run finds the lens with its second version, whose k differs at one layer)
      expect(/\b100 probes/.test(head) && /\b5(–\d+)? k-means clusters\/layer over PCA 20 components of/.test(head), `the new lens's header reads "${head.slice(0, 260)}"`)
      await lensBox(KINDS.lens).getByRole('button', { name: 'Rebuild with…' }).click()
      await until(async () => (await approach(buildForm())) === 'PCA with K-means', async () => `a rebuild starts on ${await approach(buildForm())}`)
      expect((await typedValue(halves(buildForm()).reduction, 'Components')) === '20', "a rebuild does not start from the lens's 20 components")
      await shot(size, 'kinds-made-lens')
    })

    await check(size, `jobs: Validate on ${KINDS.lens}: its chart against raw space names PCA, and K-means, which starts from a seed, has its agreement across seeds`, async () => {
      const body = await validated(size, KINDS.lens)
      expect((await versusFigure(body)) === 'PCA against raw space', `the chart against raw space says it is "${await versusFigure(body)}"`)
      await seen(body.getByRole('option', { name: /^agreement across \d+ seeds/ }), 'the measures lack the agreement across seeds')
      expect((await body.getByText(/rest on an approximate PCA/).count()) === 0, 'a validation made today says its raw-space lines are approximate')
      await until(async () => /PCA, K-means v\d draft · κ -?0\.\d+ at L\d+/.test(await text(inList(KINDS.lens))), async () => `the list's line reads "${await text(inList(KINDS.lens))}"`)
      await shotOf(body, size, 'kinds-made-validation', 2)
    })

    await check(size, `jobs: ${KINDS.plain} built and validated: PCA with Ward has no seed in it, and its validation says so`, async () => {
      if (!(await lensNamed(KINDS.plain))) await buildOnPca(size, KINDS.plain, 'Ward', 'kinds-plain-form')
      await idle()
      const made = await lensNamed(KINDS.plain)
      expect(made.answers.seeded === false && made.answers.versions.levels === true, `the lens answers ${JSON.stringify(made.answers)}`)
      const body = await validated(size, KINDS.plain)
      await seen(body.getByText(/nothing in this lens depends on a seed, so it has no agreement across seeds/), 'the validation does not say the lens has no seed')
      expect((await body.getByRole('option', { name: /^agreement across/ }).count()) === 0, 'the measures offer an agreement across seeds the lens does not have')
      expect((await versusFigure(body)) === 'PCA against raw space', `the chart against raw space says it is "${await versusFigure(body)}"`)
      expect(/ PCA, Ward v\d /.test(await text(inList(KINDS.plain))), `the list's line reads "${await text(inList(KINDS.plain))}"`)
      await shotOf(body, size, 'kinds-plain-validation', 1)
      await setPanel('k per layer', true)
      await seen(panel('k per layer').getByRole('button', { name: 'levels', exact: true }), "a lens with a tree has lost its levels row")
    })
  }

  const kindsFinishing = async (size) => {
    await check(size, `jobs: a new version of ${KINDS.lens}: k up to the 20 its grouping kept and no levels to take; cut, and Save not pressed`, async () => {
      const before = await lensNamed(KINDS.lens)
      expect(before && before.validation, `${KINDS.lens} is not validated`)
      await room(query(TANK, KINDS.lens, 'versions'))
      const body = panel('k per layer')
      await seen(body.getByText("This lens's grouping has no tree: it kept its groups for k up to 20, and has no levels to suggest."), 'the panel does not say the grouping has no tree')
      await seen(body.getByRole('button', { name: 'silhouette', exact: true }), 'the suggestions lack the silhouette row')
      expect((await body.getByRole('button', { name: 'levels', exact: true }).count()) === 0, 'a grouping without a tree is offered its levels')
      const l10 = body.getByRole('spinbutton', { name: 'k at L10', exact: true })
      expect((await l10.getAttribute('max')) === '20', `k at a layer may go to ${await l10.getAttribute('max')}`)
      if ((before.versions?.length ?? 1) < 2) {
        const next = (await l10.inputValue()) === '7' ? 6 : 7
        await l10.fill(String(next))
        await body.getByRole('button', { name: 'Cut a new version with these k' }).click()
        await until(async () => /v2 draft · 2 versions/.test(await titleOf('k per layer')), async () => `after the cut the title line reads "${await titleOf('k per layer')}"`, 30000)
        const now = panel('k per layer').getByRole('spinbutton', { name: 'k at L10', exact: true })
        await until(async () => (await now.count()) === 1 && (await now.inputValue()) === String(next), 'the new version does not hold the k that was set')
      }
      expect(/v2 draft · 2 versions/.test(await titleOf('k per layer')), `the title line reads "${await titleOf('k per layer')}"`)
      await seen(panel('k per layer').getByRole('button', { name: 'Save v2', exact: true }), 'the new version has no Save button') // never pressed: a save starts the analysts
      await shotOf(panel('k per layer'), size, 'kinds-versions', 1)
    })

    await check(size, `jobs: the smallest search from ${KINDS.lens}: the list to search is PCA's own, one setting, one test draw; ${KINDS.tuned} keeps K-means and its search says so`, async () => {
      expect(await lensNamed(KINDS.lens), `${KINDS.lens} is not built`)
      if (!(await lensNamed(KINDS.tuned))) {
        await idle()
        await room(query(TANK, KINDS.lens, 'tune'))
        const form = page.getByRole('group', { name: `Tune ${KINDS.lens}`, exact: true })
        expect((await form.getByRole('textbox', { name: 'Name', exact: true }).inputValue()) === KINDS.tuned, 'the proposed name is not the lens\'s with -tuned')
        await advanced(form)
        const grid = form.getByRole('group', { name: 'Components', exact: true })
        await seen(grid.getByRole('button'), "the list to search is not PCA's components", 2)
        expect((await form.getByRole('group', { name: 'Neighbours', exact: true }).count()) === 0, "the search still lists UMAP's neighbours")
        const switchedOn = async () => (await grid.locator('button[data-state="on"]').allInnerTexts()).map(value => value.trim())
        for (const value of (await switchedOn()).filter(value => value !== '20')) await grid.getByRole('button', { name: value, exact: true }).click()
        if (!(await switchedOn()).includes('20')) await grid.getByRole('button', { name: '20', exact: true }).click()
        expect((await switchedOn()).join() === '20', `the components left to search: ${(await switchedOn()).join(', ')}`)
        await typeIn(form, 'Test draws', 1)
        const estimate = () => text(form.getByText(/settings × \d+ layers/))
        await until(async () => /^1 settings × 24 layers × 5 folds × 1 test draws: /.test(await estimate()), async () => `the estimate reads "${await estimate()}"`)
        results.push(`${size.name} |   (the form's estimate: ${await estimate()})`)
        await shotOf(panel('Tune'), size, 'kinds-tune', 1)
        const started = Date.now()
        await form.getByRole('button', { name: 'Tune', exact: true }).click()
        await seen(form.getByText(/^Tuning (queued|running)/), 'the search shows no progress line', 1, 15000)
        await finished(() => param('lens') === KINDS.tuned, 'the search is still running: run this check again when it is done', SEARCH)
        results.push(`${size.name} |   (the search, the tuned lens's build and its validation took ${Math.round((Date.now() - started) / 1000)} s)`)
      }
      await idle()
      await room(query(TANK, KINDS.tuned, 'tuning'))
      expect(/^Tuning test AMI (-?0\.\d+|\?) at L\d+ \(k \d+\)/.test(await titleOf('Tuning')), `the title line reads "${await titleOf('Tuning')}"`)
      const body = panel('Tuning')
      await seen(body.getByText('Every candidate was grouped by K-means, the grouping of the lens the search started from.'), 'the search does not say it kept K-means')
      await seen(body.getByRole('table').getByText('20 components', { exact: true }), "the winners' settings are not said as PCA's", 24)
      const line = await text(inList(KINDS.tuned))
      expect(/PCA, K-means v1 draft · .* · tuned$/.test(line), `the list's line reads "${line}"`)
      const made = await lensNamed(KINDS.tuned)
      expect(made.settings.reduction === 'pca' && made.settings.grouping === 'kmeans', `the tuned lens was built with ${JSON.stringify(made.settings).slice(0, 200)}`)
      await charts('Tuning', 1)
      await shotOf(body, size, 'kinds-tuning', 2)
    })

    await check(size, `jobs: the axes analysis on ${KINDS.lens}: the lens's own rows are named for its reduction, and a UMAP lens's as they were`, async () => {
      const before = await lensNamed(KINDS.lens)
      expect(before && before.validation, `${KINDS.lens} is not validated`)
      await idle()
      await room(query(TANK, KINDS.lens, 'axes'))
      if ((await titleOf('Axes')) !== 'Axes run') {
        const started = Date.now()
        await panel('Axes').getByRole('button', { name: 'Work out the axes' }).click()
        await counted()
        await finished(async () => (await titleOf('Axes')) === 'Axes run', 'the axes analysis is still running: run this check again when it is done')
        results.push(`${size.name} |   (the axes analysis took ${Math.round((Date.now() - started) / 1000)} s)`)
      }
      await charts('Axes', 4)
      const techniques = async () => (await panel('Axes').getByRole('option').allTextContents()).map(label => label.trim())
      expect((await techniques()).includes('PCA lens (its k)') && (await techniques()).includes("PCA lens (each attribute's best k)"), `the techniques to choose from: ${(await techniques()).join(', ')}`)
      await shotOf(panel('Axes'), size, 'kinds-axes', 1)
      await room(query(OBJECTS, AXES_RUN, 'axes'))
      await charts('Axes', 4)
      expect((await techniques()).includes('UMAP lens (its k)'), `on a UMAP lens the techniques are: ${(await techniques()).join(', ')}`)
    })

    await check(size, `a PCA lens elsewhere: beside a UMAP lens the comparison says which is which; its flat plots are drawn; the 3-D view says what its distances mean`, async () => {
      for (const name of [MADE.lens, KINDS.lens]) expect((await lensNamed(name))?.validation, `${name} is not validated`)
      await room(query(TANK, KINDS.lens))
      await listPanel().getByRole('button', { name: 'Compare', exact: true }).click()
      const compare = panel('Compare lenses')
      for (const name of [MADE.lens, KINDS.lens]) await compare.getByRole('checkbox', { name, exact: true }).check()
      await seen(compare.getByText(new RegExp(`${MADE.lens}: UMAP, Ward`)), 'the comparison does not say which lens is UMAP with Ward')
      await seen(compare.getByText(new RegExp(`${KINDS.lens}: PCA, K-means`)), 'the comparison does not say which lens is PCA with K-means')
      await charts('Compare lenses', 1)
      await shotOf(compare, size, 'kinds-compare', 1)
      await room(query(TANK, KINDS.lens, 'layers'))
      await charts('Layers at a glance', 1)
      await page.waitForTimeout(600)
      const drawn = await drawnPlots()
      const empty = drawn.cells.flatMap((cell, layer) => (cell.inked < 150 ? [`L${layer}`] : []))
      expect(!empty.length, `nearly nothing is drawn at ${empty.join(', ')}`)
      await shotOf(panel('Layers at a glance'), size, 'kinds-glance', 1)
      await page.goto(`${APP}/rooms/observatory?${query(TANK, KINDS.lens)}&fill=d3&zoom=24`)
      await seen(page.getByText(/^Distances inside a layer are the lens's own/), 'the 3-D view of a PCA lens does not say what its distances mean', 1, 30000)
      await page.waitForTimeout(3500)
      await shot(size, 'kinds-3d')
      await page.goto(`${APP}/rooms/observatory?${query(TANK, VALIDATED)}&fill=d3&zoom=24`)
      await seen(page.getByText(/^Near points are neighbours/), "the 3-D view of a UMAP lens has lost its own note", 1, 30000)
    })

    await check(size, 'Build, kept as it is until the retirement: it lists a lens of a new kind and opens its results; its line under "Grouping and site" names the three groupings', async () => {
      expect((await lensNamed(KINDS.lens))?.validation, `${KINDS.lens} is not validated`)
      await page.goto(`${APP}/build?${query(TANK, KINDS.lens)}`)
      await page.getByText('Lenses on this capture').waitFor({ timeout: 15000 })
      const card = page.locator('div.bg-white.border.border-gray-200.rounded.p-2').filter({ has: page.getByText(KINDS.lens, { exact: true }) }).first()
      await seen(card, 'Build does not list the PCA lens', 1, 15000)
      await card.getByRole('button', { name: /^validation/ }).first().click()
      await seen(card.locator('canvas'), "Build does not draw the PCA lens's validation", 3, 20000)
      await card.evaluate(el => el.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(1500)
      await shot(size, 'kinds-build-validation')
      await card.getByRole('button', { name: /^validation/ }).first().click()
      await page.getByRole('button', { name: /^Advanced/ }).click()
      const heading = page.getByText('Grouping and site', { exact: true })
      await seen(heading, 'Build\'s form has no "Grouping and site"')
      const line = await text(heading.locator('xpath=following-sibling::p[1]'))
      expect(line === 'Ward; Spectral; K-means', `the line under it reads "${line}"`)
      await heading.evaluate(el => el.scrollIntoView({ block: 'center' }))
      await page.waitForTimeout(600)
      await shot(size, 'kinds-build-grouping-line')
    })
  }

  // Lenses of designed values (docs/plans/designed-value-lenses.md, step 3): a direction for each value
  // of one designed axis, fitted by mass-mean or by logistic regression; a node is one value. Two are
  // built from the room's form on the tank capture, once: one on every item (the label's five senses,
  // mass-mean), one on two chosen senses (logistic regression).
  const VALUES = { whole: 'walk-designed-mass-mean', two: 'walk-designed-logistic-two' }
  // the capture's kept lenses of designed values, and its six kinds of lens with nodes as built
  const FIRST = { label: ['tank-label-mass-mean', 'tank-label-logistic'], register: 'tank-register-mass-mean' }
  const KINDS_BUILT = ['tank-k5-n15', 'tank-k5-n15-spectral', 'tank-k5-n15-kmeans', 'tank-k5-pca50', 'tank-k5-pca50-spectral', 'tank-k5-pca50-kmeans']
  const SENSES = ['aquarium', 'clothing', 'scuba', 'septic', 'vehicle'] // the tank capture's label, in the order of a lens's nodes
  const valuesForm = () => page.getByRole('group', { name: 'Build a lens of designed values' })
  const chip = (form, value) => form.getByRole('button', { name: new RegExp(`^${value} \\(\\d+\\)$`) })
  const validationOf = name => api(`/api/sessions/${TANK}/lenses/${name}/validation`)
  const median = values => { const sorted = [...values].sort((a, b) => a - b); const mid = (sorted.length - 1) / 2; return (sorted[Math.floor(mid)] + sorted[Math.ceil(mid)]) / 2 }
  // a lens built from the form for designed values: the method, and the values kept (every value when none are named)
  const buildValues = async (size, name, method, keep, part) => {
    await idle()
    await room(query(TANK, VALIDATED, 'values'))
    const form = valuesForm()
    await seen(form, 'the form for designed values is not drawn')
    await form.getByRole('radio', { name: method, exact: true }).click()
    if (keep) for (const value of SENSES) if (!keep.includes(value)) await chip(form, value).click()
    await form.getByRole('textbox', { name: 'Name', exact: true }).fill(name)
    await shotOf(panel('New lens'), size, part, 1)
    const started = Date.now()
    await form.getByRole('button', { name: 'Build', exact: true }).click()
    await finished(() => param('lens') === name, 'the lens is still being built: run this check again when it is done')
    results.push(`${size.name} |   (the build of ${name} took ${Math.round((Date.now() - started) / 1000)} s)`)
    await address('open', 'values results')
    await seen(valuesForm(), 'the form went away with the build')
  }

  const designed = async (size) => {
    await check(size, 'designed values: the third approach to a new lens, one form in view at a time: an axis of the capture, its values with their items, the two methods, a name that follows them; one value alone and a taken name are refused; nothing built', async () => {
      await room(query(TANK, VALIDATED, 'build'))
      await seen(buildForm(), 'the form for nodes is not open')
      await page.getByRole('radio', { name: 'Designed values', exact: true }).click()
      await address('open', 'values')
      const form = valuesForm()
      await seen(form, 'the form for designed values is not drawn')
      expect((await buildForm().count()) === 0, 'two forms are shown at once')
      const options = await api(`/api/captures/${TANK}/lens-options`)
      const axis = form.getByRole('combobox', { name: 'Axis', exact: true })
      const offered = (await axis.locator('option').allInnerTexts()).map(o => o.trim()).join('; ')
      const real = Object.entries(options.designed_axes).map(([name, values]) => `${name} (${Object.keys(values).length} values)`).join('; ')
      expect(offered === real && /^label \(5 values\)/.test(offered), `the axes offered are "${offered}", and the capture's are "${real}"`)
      for (const [value, items] of Object.entries(options.designed_axes.label))
        await seen(form.getByRole('button', { name: `${value} (${items})`, exact: true }), `no value reads "${value} (${items})"`)
      const all = Object.values(options.designed_axes.label).reduce((sum, n) => sum + n, 0)
      await seen(form.getByText(`${all} items of 5 values`, { exact: true }), `the form does not count ${all} items of 5 values`)
      const name = form.getByRole('textbox', { name: 'Name', exact: true })
      const build = form.getByRole('button', { name: 'Build', exact: true })
      const named = (as, when) => until(async () => (await name.inputValue()) === as, async () => `${when} the name is "${await name.inputValue()}", not "${as}"`, 4000)
      await named('label-mass-mean-p1', 'to start with')
      await form.getByRole('radio', { name: 'Logistic regression', exact: true }).click()
      await named('label-logistic-p1', 'with the other method')
      await axis.selectOption('register')
      await named('register-logistic-p1', 'on another axis')
      await seen(form.getByRole('button', { name: /^(casual|narrative|technical) \(\d+\)$/ }), 'the register\'s three values are not offered', 3)
      await chip(form, 'casual').click()
      await chip(form, 'narrative').click()
      await seen(form.getByText('Choose 2 values or more of register.'), 'one value alone is not refused')
      expect(await build.isDisabled(), 'Build is on with one value')
      await chip(form, 'casual').click()
      await seen(form.getByText(/items of 2 values$/), 'two values are not counted')
      expect(!(await build.isDisabled()), 'Build is off with two values')
      await name.fill(VALIDATED)
      await seen(form.getByText('Name: a lens of this name exists.'), 'a name the capture holds is not refused')
      expect(await build.isDisabled(), 'Build is on under a taken name')
      await shotOf(panel('New lens'), size, 'values-form', 1)
      await page.getByRole('radio', { name: 'One mass-mean axis' }).click()
      await address('open', 'massmean')
      await seen(page.getByRole('group', { name: 'Build a mass-mean axis' }), 'the axis form did not take its place')
      await gone(valuesForm(), 'the form for designed values stayed beside the axis form')
    })

    await check(size, `jobs: ${VALUES.whole} built from the form: mass-mean, a direction for each of the label's five values, on every item; it comes onto the bench with its results, in a group of its own, with nothing to validate, rebuild or tune`, async () => {
      if (!(await lensNamed(VALUES.whole))) await buildValues(size, VALUES.whole, 'Mass-mean', null, 'values-made-form')
      await idle()
      await room(query(TANK, VALUES.whole, 'results'))
      const lens = await lensNamed(VALUES.whole)
      const best = lens.validation.best
      const scored = `κ ${best.kappa.toFixed(2)} at L${best.layer}`
      await seen(list().getByRole('region', { name: 'Lenses of designed values' }).getByRole('button'), 'the list has no group of lenses of designed values')
      const line = await text(inList(VALUES.whole))
      expect(line.includes('mass-mean') && line.includes(`label: 5 values · ${scored}`), `its line in the list reads "${line}"`)
      const box = lensBox(VALUES.whole)
      const head = await text(box.locator('header'))
      expect(head.includes(`${lens.n_items} probes`) && /5 nodes\/layer, one for each value of label fitted by mass-mean on residual stream activations\./.test(head),
        `the header reads "${head.slice(0, 240)}"`)
      expect(head.includes(`${SENSES.join(', ')} · token position 1 · draft`), `the header does not list the values: "${head.slice(0, 300)}"`)
      expect(head.includes(`held out on label: ${scored}`) && head.includes('fitted on the design'), `the badges read "${head.slice(-200)}"`)
      expect((await box.getByRole('button', { name: /^Validate/ }).count()) === 0 && (await box.getByRole('button', { name: 'Rebuild with…' }).count()) === 0,
        'a lens of designed values offers a validation or a rebuild')
      await seen(box.getByRole('button', { name: 'Open in the observatory' }), 'no way to the observatory')
      const sections = (await triggers(box).allInnerTexts()).map(title => title.replace(/\s+/g, ' ').replace(/^▸ ?/, '').trim())
      expect(sections.length === 1 && sections[0] === `Results ${scored} · weaker folds`, `its sections read: ${sections.join(' | ')}`)
      await charts('Results', 3, 30000)
      const body = panel('Results')
      const validation = await validationOf(VALUES.whole)
      expect(/ mass-mean on label: 5 values\. stratified, identical texts kept together, 5 folds/.test(await text(body)), `the results begin "${(await text(body)).slice(0, 160)}"`)
      // the held-out chart draws the validation's own numbers
      const held = JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }).first(), 'JSON data')).text)
      const kappas = Array.from({ length: 24 }, (_, layer) => validation.layers[String(layer)]['5'].heldout.label.kappa)
      expect(held.recipe.lens.fitted_on.method === 'mass_mean' && held.rows.length === 24 && held.rows.every((row, layer) => row['κ'] === kappas[layer]),
        `the chart's κ begins ${held.rows.slice(0, 3).map(row => row['κ'])}, and the validation's ${kappas.slice(0, 3)}`)
      // the table of answers opens at the best layer, with the validation's own counts, and reads another layer when asked
      const table = body.getByRole('table', { name: `Answers at layer ${best.layer}`, exact: true })
      await seen(table, `the table of answers does not open at L${best.layer}`)
      const cells = (await table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: /^scuba/ }) }).getByRole('cell').allInnerTexts()).map(cell => cell.trim())
      const counts = validation.layers[String(best.layer)]['5'].confusion[SENSES.indexOf('scuba')]
      expect(cells.slice(0, 5).join(',') === counts.join(','), `scuba's row reads ${cells.join(',')}, and the validation holds ${counts.join(',')}`)
      await body.getByRole('combobox', { name: /^at layer/ }).selectOption('0')
      await seen(body.getByRole('table', { name: 'Answers at layer 0', exact: true }), 'the table does not follow the layer chosen')
      // the list's own group in view beside the bench's head
      await list().getByRole('region', { name: 'Lenses of designed values' }).evaluate(el => el.scrollIntoView({ block: 'start' }))
      await box.locator('header').evaluate(el => el.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(500)
      await shot(size, 'values-top')
      await shotOf(body, size, 'values-results')
    })

    await check(size, `jobs: ${VALUES.two} built from the form: logistic regression on two chosen values of the label; a lens of those values' items, its table of answers two by two`, async () => {
      if (!(await lensNamed(VALUES.two))) await buildValues(size, VALUES.two, 'Logistic regression', ['aquarium', 'scuba'], 'values-made-two-form')
      await idle()
      await room(query(TANK, VALUES.two, 'results'))
      const lens = await lensNamed(VALUES.two)
      const options = await api(`/api/captures/${TANK}/lens-options`)
      const items = options.designed_axes.label.aquarium + options.designed_axes.label.scuba
      expect(lens.fitted_on.method === 'logistic' && lens.fitted_on.values.join(',') === 'aquarium,scuba' && lens.n_items === items,
        `the lens was fitted on ${JSON.stringify(lens.fitted_on)} with ${lens.n_items} items (the two values have ${items})`)
      const head = await text(lensBox(VALUES.two).locator('header'))
      expect(head.includes(`${items} probes`) && /2 nodes\/layer, one for each value of label fitted by logistic regression on/.test(head)
        && head.includes('aquarium, scuba · token position 1'), `the header reads "${head.slice(0, 300)}"`)
      const line = await text(inList(VALUES.two))
      expect(line.includes('logistic regression') && line.includes('label: 2 values'), `its line in the list reads "${line}"`)
      const table = panel('Results').getByRole('table', { name: `Answers at layer ${lens.validation.best.layer}`, exact: true })
      await seen(table, 'the table of answers is not drawn', 1, 20000)
      expect((await table.getByRole('rowheader').count()) === 2 && (await table.getByRole('columnheader').count()) === 4, 'the table is not two by two')
    })

    await check(size, `a reading: the whole capture through ${VALUES.two}, each class on one value's direction; the lens's own items are read by the fits that did not see them; another direction; the export`, async () => {
      expect(await lensNamed(VALUES.two), `${VALUES.two} is not built`)
      await room(query(TANK, VALUES.two, 'results'))
      const body = panel('Results')
      const reading = await api(`/api/sessions/${TANK}/lenses/${VALUES.two}/readings?target=${TANK}`)
      const own = reading.items.filter(item => item.held_out).length
      expect(reading.items.length > own && own === (await lensNamed(VALUES.two)).n_items, `the reading holds ${reading.items.length} items, ${own} of them the lens's own`)
      await seen(body.getByText(new RegExp(`^${reading.items.length} items of ${TANK} at token position 1, by their label; the ${own} the lens was fitted on are read by the fits that did not see them`)),
        'the reading does not say what it read', 1, 30000)
      await charts('Results', 3, 30000)
      const direction = body.getByRole('combobox', { name: /^direction of/ })
      expect((await direction.locator('option').allInnerTexts()).map(o => o.trim()).join(',') === 'aquarium,scuba', 'the directions offered are not the lens\'s two values')
      await direction.selectOption({ label: 'scuba' })
      await page.waitForTimeout(800)
      const file = JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }).last(), 'JSON data')).text)
      expect(file.recipe.direction === 'scuba' && file.recipe.held_out_items === own && file.recipe.classes.length === 5,
        `the export's recipe says ${JSON.stringify({ direction: file.recipe.direction, held_out_items: file.recipe.held_out_items, classes: file.recipe.classes })}`)
      // the chart draws the reading's own numbers: the median of each class on scuba's direction at the last layer
      const last = reading.layers.length - 1
      for (const sense of SENSES) {
        const real = median(reading.items.flatMap((item, i) => (item.label === sense ? [reading.positions[i][last][1]] : [])))
        const drawn = file.rows[last][sense]
        expect(Math.abs(drawn - real) < 1e-6, `${sense}'s median on scuba's direction at L${reading.layers[last]} is drawn as ${drawn}, and the reading gives ${real}`)
      }
      const scuba = file.rows[last].scuba
      expect(SENSES.every(sense => sense === 'scuba' || file.rows[last][sense] < scuba), 'the scuba items do not sit highest on scuba\'s direction at the last layer')
      await shotOf(body.getByText('Readings', { exact: true }).locator('xpath=../..'), size, 'values-reading', 1)
    })

    await check(size, `compare: ${VALUES.whole} beside a lens with nodes on the label, each named for what made it; on another axis it has no line, and the chart says why`, async () => {
      expect(await lensNamed(VALUES.whole), `${VALUES.whole} is not built`)
      await room(query(TANK, VALUES.whole, 'compare'))
      const body = panel('Compare lenses')
      const box = name => body.locator('label').filter({ has: page.getByText(name, { exact: true }) }).getByRole('checkbox')
      await seen(box(VALUES.whole), 'the comparison does not offer the lens of designed values', 1, 15000)
      while (await body.getByRole('checkbox', { checked: true }).count()) await body.getByRole('checkbox', { checked: true }).first().uncheck()
      await box(VALIDATED).check()
      await box(VALUES.whole).check()
      await charts('Compare lenses', 1)
      await seen(body.getByText(/A lens of designed values was fitted on the values it is scored on/), 'the chart does not say what such a lens\'s line is', 1, 15000)
      const said = await text(body)
      expect(said.includes(`${VALIDATED}: UMAP, Ward`) && said.includes(`${VALUES.whole}: mass-mean`), 'the chart does not say which lens is of which kind')
      const validation = await validationOf(VALUES.whole)
      const drawn = JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }), 'JSON data')).text)
      const column = `${VALUES.whole} (fitted on the values)`
      const real = Array.from({ length: 24 }, (_, layer) => validation.layers[String(layer)]['5'].heldout.label.ami)
      expect(drawn.rows.length === 24 && drawn.rows.every((row, layer) => row[column] === real[layer]),
        `the lens's line begins ${drawn.rows.slice(0, 3).map(row => row[column])}, and its validation's AMI ${real.slice(0, 3)}`)
      expect(drawn.rows.some(row => typeof row[VALIDATED] === 'number'), `the lens with nodes has no line beside it`)
      await shotOf(body, size, 'values-compare', 1)
      await body.getByRole('combobox', { name: 'Axis', exact: true }).selectOption('register')
      await seen(body.getByText(`scored on the axis it was fitted on only, so not shown on register: ${VALUES.whole} (label)`), 'the chart does not say why the lens has no line on register')
      const other = JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }), 'JSON data')).text)
      expect(!Object.keys(other.rows[0]).some(key => key.startsWith(VALUES.whole)), 'the lens has a line on an axis it was not fitted on')
    })

    // The capture's first kept lenses of designed values (`/cluster` OP-L13 built them: the walk reads
    // them and builds none) beside its six kinds of lens with nodes as built: the same 499 items, the
    // same folds, so the chart has nothing to warn of
    await check(size, `compare: the first lenses of designed values (${FIRST.label.join(', ')}) beside the six kinds of lens with nodes, by κ on the label: eight lines on one footing and no warning; on the register ${FIRST.register} has its line and the other two are said to have none`, async () => {
      for (const name of [...KINDS_BUILT, ...FIRST.label, FIRST.register]) expect(await lensNamed(name), `${name} is not in the lake`)
      await room(query(TANK, FIRST.label[0], 'compare'))
      const body = panel('Compare lenses')
      const box = name => body.locator('label').filter({ has: page.getByText(name, { exact: true }) }).getByRole('checkbox')
      await seen(box(FIRST.register), 'the comparison does not offer the lens on the register', 1, 15000)
      while (await body.getByRole('checkbox', { checked: true }).count()) await body.getByRole('checkbox', { checked: true }).first().uncheck()
      for (const name of [...KINDS_BUILT, ...FIRST.label]) await box(name).check()
      await body.getByRole('combobox', { name: 'Measure', exact: true }).selectOption('kappa')
      await charts('Compare lenses', 1)
      const kappaOf = async name => {
        const validation = await validationOf(name)
        const { axis, values } = validation.fitted_on
        return Array.from({ length: 24 }, (_, layer) => validation.layers[String(layer)][String(values.length)].heldout[axis].kappa)
      }
      let drawn = null
      await until(async () => {
        drawn = JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }), 'JSON data')).text)
        return [...KINDS_BUILT, ...FIRST.label.map(name => `${name} (fitted on the values)`)].every(column => column in drawn.rows[0])
      }, () => `the chart's lines are ${Object.keys(drawn.rows[0]).join(', ')}`, 20000)
      expect(drawn.recipe.measure === 'kappa' && drawn.recipe.axis === 'label', `the export says ${drawn.recipe.measure} on ${drawn.recipe.axis}`)
      for (const name of FIRST.label) {
        const real = await kappaOf(name)
        expect(drawn.rows.length === 24 && drawn.rows.every((row, layer) => row[`${name} (fitted on the values)`] === real[layer]),
          `${name}'s line begins ${drawn.rows.slice(0, 3).map(row => row[`${name} (fitted on the values)`])}, and its validation's κ ${real.slice(0, 3)}`)
      }
      expect(KINDS_BUILT.every(name => drawn.rows.every(row => typeof row[name] === 'number')), 'a lens with nodes has a layer without a score')
      expect(drawn.recipe.warnings.length === 0, `the chart warns: ${drawn.recipe.warnings.join('; ')}`)
      expect(new Set(drawn.recipe.lenses.map(lens => JSON.stringify(lens.folds))).size === 1, 'the lenses were not held out on the same folds')
      await shotOf(body, size, 'values-first-label', 1)
      // on the register: the lens fitted on it, beside what the nodes of the six kinds say of it
      await box(FIRST.register).check()
      await body.getByRole('combobox', { name: 'Axis', exact: true }).selectOption('register')
      await seen(body.getByText(`scored on the axis it was fitted on only, so not shown on register: ${FIRST.label.map(name => `${name} (label)`).join(', ')}`),
        'the chart does not say why the two lenses fitted on the label have no line on the register', 1, 15000)
      let other = null
      await until(async () => {
        other = JSON.parse((await exported(body.getByRole('button', { name: 'Export ▾' }), 'JSON data')).text)
        return other.recipe.axis === 'register' && `${FIRST.register} (fitted on the values)` in other.rows[0]
      }, () => `on the register the chart's lines are ${Object.keys(other.rows[0]).join(', ')}`, 20000)
      const real = await kappaOf(FIRST.register)
      expect(other.rows.every((row, layer) => row[`${FIRST.register} (fitted on the values)`] === real[layer]), `${FIRST.register}'s line is not its validation's κ`)
      expect(!Object.keys(other.rows[0]).some(key => FIRST.label.some(name => key.startsWith(name))), 'a lens fitted on the label has a line on the register')
      expect(KINDS_BUILT.every(name => other.rows.every(row => typeof row[name] === 'number')), 'a lens with nodes has no score on the register')
      await shotOf(body, size, 'values-first-register', 1)
    })

    await check(size, `a \`show\` command opens the form for designed values, and such a lens with its results; Open in the observatory takes ${VALUES.whole} there, where its flows between its five values are drawn; ${VALUES.two}, whose items no lens on attention's write holds, is offered no build from the attention row, and its two values are drawn as they are`, async () => {
      expect(await lensNamed(VALUES.whole), `${VALUES.whole} is not built`)
      await room(query(TANK, VALIDATED))
      await show({ workspace: 'workshop', session: TANK, lens: VALIDATED, open: ['values'] })
      await until(() => param('open') === 'values', () => `after the command the address is ${page.url().split('/rooms/')[1]}`)
      await seen(valuesForm(), 'the command did not open the form for designed values')
      await show({ workspace: 'workshop', session: TANK, lens: VALUES.whole, open: 'results' })
      await until(() => param('lens') === VALUES.whole && param('open') === 'results', () => `after the second command the address is ${page.url().split('/rooms/')[1]}`)
      await seen(lensBox(VALUES.whole).getByRole('button', { name: 'Open in the observatory' }), 'the lens the command named is not on the bench', 1, 15000)
      const from = failed.length
      await lensBox(VALUES.whole).getByRole('button', { name: 'Open in the observatory' }).click()
      await until(() => path() === '/rooms/observatory' && param('lens') === VALUES.whole && param('session') === TANK, () => `the button led to ${page.url()}`)
      await seen(page.locator('[data-panel][id="charts"] canvas'), 'the observatory did not draw the lens', 2, 30000)
      await page.waitForTimeout(2500)
      // the observatory asks such a lens for nothing it cannot answer (no cards, no marks against raw space)
      const refused = [...new Set(failed.slice(from))].filter(request => request.includes(`/${VALUES.whole}/`))
      expect(refused.length === 0, `the observatory was refused ${refused.join(', ')}`)
      await shot(size, 'values-observatory')
      // a lens on two of the label's values: no lens on attention's write holds its 199 items. The row's
      // build would copy settings such a lens does not have, onto every item of the capture (a UMAP lens
      // of 499): it is not offered, and the button says why
      expect(await lensNamed(VALUES.two), `${VALUES.two} is not built`)
      const before = failed.length
      await page.goto(`${APP}/rooms/observatory?session=${TANK}&lens=${VALUES.two}`)
      await seen(page.locator('[data-panel][id="charts"] canvas'), 'the observatory did not draw the lens of two values', 2, 30000)
      const row = page.locator('[data-attention-line]')
      await seen(row.getByText("no lens on attention's write holds these items"), 'the row does not say that no lens pairs', 1, 15000)
      const offer = row.getByRole('button', { name: 'Build one' })
      expect(await offer.isDisabled(), 'a build is offered from a lens of designed values: it would be a UMAP lens on every item of the capture')
      expect(/lens of designed values.*chooses its items by its values/.test(await offer.getAttribute('title')), `the offer's reason reads: ${await offer.getAttribute('title')}`)
      // two values are drawn as they are: the 3-D view does not speak of three main directions
      const space = page.locator('[data-panel][id="d3"]')
      await seen(space.getByText("Each point is an item's positions on the values' directions. Gaps between layers are not measures."),
        'the 3-D view of a lens of two values does not say what its points are', 1, 15000)
      await seen(space.getByText(/the lens's own space as it is \(three dimensions or fewer\)/), "the 3-D view's line speaks of three main directions of a lens of two values")
      await page.waitForTimeout(2500)
      const refusedTwo = [...new Set(failed.slice(before))].filter(request => request.includes(`/${VALUES.two}/`))
      expect(refusedTwo.length === 0, `the observatory was refused ${refusedTwo.join(', ')}`)
      await shot(size, 'values-observatory-two')
    })

    // The old pages (L72, L73): Build's and Layers' own files are not touched, so this part says how
    // they stand with such a lens. The panels they share with the workshop say their own words
    const buildCard = name => page.locator('div.bg-white.border.border-gray-200.rounded.p-2').filter({ has: page.getByText(name, { exact: true }) }).first()
    const foldDock = async () => {
      const dock = page.locator('[data-panel][id="dock"]')
      if ((await dock.boundingBox()).height > 60) await page.getByRole('button', { name: /MUD terminal/ }).click()
      await until(async () => (await dock.boundingBox()).height < 60, 'the terminal did not fold')
    }
    const openBuild = async () => {
      await page.goto(`${APP}/build?session=${TANK}`)
      await page.getByText('Lenses on this capture').waitFor({ timeout: 20000 })
      await foldDock()
      await seen(buildCard(VALUES.whole), `Build does not list ${VALUES.whole}`, 1, 20000)
      await buildCard(VALUES.whole).scrollIntoViewIfNeeded()
      return buildCard(VALUES.whole)
    }
    const jobsNow = async () => (await api('/api/jobs')).length

    await check(size, `the old Build page lists ${VALUES.whole} with what it is; its validation, axes and report buttons open the shared panels: the answers held out, why there is no axes analysis, and the backend's reason for no report`, async () => {
      expect(await lensNamed(VALUES.whole), `${VALUES.whole} is not built`)
      const card = await openBuild()
      const said = await text(card)
      expect(/5 nodes\/layer, one for each value of label/.test(said) && /fitted on the design/.test(said), `the card says: ${said.slice(0, 160)}`)
      expect((await card.getByRole('button', { name: /^Validate/ }).count()) === 0, 'Build offers to validate a lens that is validated as it is built')
      await shotOf(card, size, 'values-build-card', 1)
      const section = async (button, shown, note, part) => {
        await card.getByRole('button', { name: button }).first().click()
        await seen(shown(), note, 1, 15000)
        await page.waitForTimeout(800)
        await shotOf(card, size, part, 1)
        await card.getByRole('button', { name: button }).first().click()
        await gone(shown(), `${part}: the panel did not fold`)
      }
      await section(/^validation/, () => card.getByText(/^mass-mean on label: 5 values\./), 'the validation panel does not show the lens as fitted', 'values-build-validation')
      const before = failed.length
      await section(/^axes/, () => card.locator('[data-no-axes]', { hasText: 'No axes analysis for this lens' }), 'the axes panel does not say why there is none', 'values-build-axes')
      expect(!failed.slice(before).some(request => /\/axes$/.test(request)), 'the axes panel asked the backend for an analysis it refuses')
      await section(`Report on ${VALUES.whole}`, () => card.locator('[data-report-refused]', { hasText: /^None: .* is a lens of designed values: cards are for lenses whose nodes were found without the labels\.$/ }),
        "the report panel does not show the backend's reason", 'values-build-report')
      expect((await card.getByRole('button', { name: /Write report|Write again/ }).count()) === 0, 'a report is offered on a lens that has none')
    })

    await check(size, `Build's own tune and k forms on ${VALUES.whole}: a search and a new k end in the backend's refusal, in words, and nothing is started or cut; rebuild with… fills the ordinary form (never built here)`, async () => {
      const card = await openBuild()
      const [jobs, versions] = [await jobsNow(), (await lensNamed(VALUES.whole)).versions.length]
      await card.getByRole('button', { name: /^tune/ }).click()
      await seen(card.getByText('Tune this lens'), "Build's tune form did not open")
      await card.getByRole('button', { name: 'Tune', exact: true }).click()
      await seen(card.getByText(/is a lens of designed values: a direction for each value, with no settings to tune/), "the search's refusal is not shown in words", 1, 15000)
      await shotOf(card, size, 'values-build-tune', 1)
      await card.getByRole('button', { name: /^tune/ }).click()
      await card.getByRole('button', { name: /^k per layer/ }).click()
      const cut = card.getByRole('button', { name: 'Cut a new version with these k' })
      await seen(cut, "Build's k table did not open", 1, 15000)
      expect(await cut.isDisabled(), 'a cut is offered before any k is changed')
      const first = card.locator('input[type="number"]').first()
      await first.fill('4')
      await until(() => cut.isEnabled(), 'changing a k does not offer the cut')
      await cut.click()
      await seen(card.getByText(/is a lens of designed values: its nodes are its values, so there is no other k to cut it at/), "the cut's refusal is not shown in words", 1, 15000)
      await seen(card.locator('[data-report-refused]'), "the k advisor does not show the backend's reason")
      await shotOf(card, size, 'values-build-k', 1)
      await card.getByRole('button', { name: /^k per layer/ }).click()
      expect((await jobsNow()) === jobs, 'a job was started from a refused request')
      expect((await lensNamed(VALUES.whole)).versions.length === versions, 'the lens has a new version')
      // rebuild with…: Build's own form, filled as for a lens that found its own groups. Its Build button
      // would make a UMAP lens on every item of the capture under this lens's name: it is never pressed
      await card.getByRole('button', { name: 'rebuild with…' }).click()
      await seen(page.getByText(`Rebuild ${VALUES.whole} with other settings`).or(page.getByText('with other settings')), "Build's form did not take the lens")
      await page.evaluate(() => document.querySelector('.overflow-y-auto')?.scrollTo(0, 0))
      await page.waitForTimeout(600)
      await shot(size, 'values-build-rebuild')
      await page.getByRole('button', { name: 'a new lens instead' }).click()
      expect((await jobsNow()) === jobs, 'a job was started')
    })

    await check(size, `Open in Layers takes ${VALUES.whole} to the old Layers page, which draws its flows between its five values`, async () => {
      const card = await openBuild()
      await card.getByRole('button', { name: 'Open in Layers' }).click()
      await until(() => path() === '/layers' && param('lens') === VALUES.whole && param('session') === TANK, () => `the button led to ${page.url()}`)
      await seen(page.locator('canvas'), 'Layers did not draw the lens', 2, 30000)
      await seen(page.getByText('5 nodes/layer, one for each value of label'), 'Layers does not say what the lens is', 1, 15000)
      await foldDock()
      await page.waitForTimeout(2500)
      await shot(size, 'values-layers')
    })
  }

  // PARTS
  try {
    for (const size of SIZES) {
      if (ONLY_SIZE && size.name !== ONLY_SIZE) continue
      await page.setViewportSize({ width: size.width, height: size.height })
      await reading(size)
      await shell(size)
      // the jobs run once: the first three at the desktop size, the rest at the laptop's
      if (size === SIZES[0]) await making(size)
      else await finishing(size)
      await glance(size)
      // the new kinds of lens: the form at both sizes; its jobs once, the first four at the desktop size
      await kindsForm(size)
      if (size === SIZES[0]) await kindsMaking(size)
      else await kindsFinishing(size)
      // the lenses of designed values: every check at both sizes; its two jobs run once, at whichever size comes first
      await designed(size)
    }
  } finally {
    page.off('pageerror', onPageError)
    page.off('console', onConsole)
    page.off('response', onResponse)
  }
  const refused = [...new Set(failed)]
  return [...results, `refused requests: ${refused.length ? refused.join(', ') : 'none'}`].join('\n')
}
