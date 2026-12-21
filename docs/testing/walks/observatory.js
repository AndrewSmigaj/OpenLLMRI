// The observatory's walk: every line of the new app's checklist for the observatory (docs/architecture/
// plan.md "The new app's checklist"), in a real browser against the real backend, at desktop and
// laptop sizes, with pictures into screens/new-app/observatory/new/; then the entrance hall's map at
// three window sizes. Run it with the Playwright tool's
// "run code" call (filename: this file) while the backend (no model needed) and the app are up. It
// reads three lenses that are in this lake: a saved lens with its validation and node details, a lens
// on an agent's ticks with a reading of another tick, and a legacy schema. It changes nothing in the
// lake: it starts no job and writes no report. Its `show` commands reach every open app, so close
// other windows of the app first. It returns one line per check: ok, or what went wrong.
async (page) => {
  const APP = 'http://localhost:5173'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/observatory/new'
  const TANK = 'session=session_1434a9be&lens=tank-k5-n15'
  const LEGACY = 'session=session_1434a9be&lens=tank_polysemy_k6_n15&legacy=1'
  const TICKS = 'session=session_b629b6c5&lens=friend-foe-t1'
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const results = []
  const errors = []
  page.on('pageerror', e => errors.push(String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)) })

  const failed = [] // requests the backend refused, by path (a lens answers 404 for what isn't worked out yet)
  page.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${new URL(r.url()).pathname}`) })

  const param = key => new URL(page.url()).searchParams.get(key)
  const expect = (condition, note) => { if (!condition) throw new Error(note) }
  // The page draws after an action, so every check waits for what it looks for
  const until = async (test, note, ms = 8000) => {
    const end = Date.now() + ms
    while (!(await test())) {
      if (Date.now() > end) throw new Error(typeof note === 'function' ? note() : note)
      await page.waitForTimeout(150)
    }
  }
  const seen = (locator, note, least = 1) => until(async () => (await locator.count()) >= least, note)
  const gone = (locator, note) => until(async () => (await locator.count()) === 0, note)
  const address = (key, value) => until(() => param(key) === value, () => `${key} is ${param(key)} in the address, not ${value}`, 4000)
  // a layout is still when a panel's box no longer moves
  const still = async locator => {
    let last = ''
    await until(async () => {
      const now = JSON.stringify(await locator.boundingBox())
      const same = now === last
      last = now
      if (!same) await page.waitForTimeout(250)
      return same
    }, 'the layout never came to rest')
  }
  const show = view => page.request.post('http://localhost:8000/api/commands',
    { data: { verb: 'show', by: 'the-walk', view } })
  const path = () => new URL(page.url()).pathname
  const drawn = (least = 2) => seen(page.locator('[data-panel][id="charts"] canvas'), 'the charts are not drawn', least)
  const open = async (query, charts = 2) => {
    await page.goto(`${APP}/rooms/observatory?${query}`)
    await page.getByRole('button', { name: /Fold Clusters|Open Clusters/ }).waitFor({ timeout: 20000 })
    await drawn(charts)
    await page.waitForTimeout(700)
  }
  const shot = (size, name) => page.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` })
  const radio = name => page.getByRole('radio', { name, exact: true })
  const tab = name => page.getByRole('tab', { name, exact: true })
  const tables = () => page.locator('[data-panel][id="lower"]')
  const side = () => page.locator('[data-panel][id="side"]')
  // a request the backend refused is logged by the browser as an error too; those are listed apart
  const real = list => list.filter(text => !text.startsWith('Failed to load resource'))
  const check = async (size, line, run) => {
    const before = errors.length
    try {
      await run()
      const fresh = real(errors.slice(before))
      results.push(`${size.name} | ${line} | ${fresh.length ? `console errors: ${fresh.join(' / ')}` : 'ok'}`)
    } catch (e) {
      results.push(`${size.name} | ${line} | FAILED: ${String(e.message || e).split('\n')[0].slice(0, 220)}`)
    }
  }

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })

    await check(size, 'pickers: the capture with its item count and target word, the lens, legacy schemas apart; jobs', async () => {
      await open(`${TANK}&sel=L12C2`)
      await seen(page.getByText(/499 items · "tank"/), 'no item count and target word')
      const lens = page.getByRole('combobox', { name: 'Lens' })
      await until(async () => (await lens.inputValue()) === 'lens:tank-k5-n15', 'the lens picker does not show the lens')
      await seen(lens.locator('optgroup[label="Legacy schemas"] option'), 'no legacy group')
      await seen(page.getByRole('button', { name: /^Jobs/ }), 'no jobs button')
      await shot(size, 'room-node')
    })

    await check(size, 'the cluster Sankey over all layers and the output column', async () => {
      const strip = page.getByRole('navigation', { name: 'Layers' })
      expect(await strip.getByRole('button').count() === 25, 'the strip is not 24 layers and the output')
      await seen(strip.getByRole('button', { name: 'Go to Output' }), 'no output column')
      await drawn()
    })

    await check(size, 'the expert Sankey: ranks 1 to 4 and all, top-N or all links', async () => {
      await radio('Rank 3').click()
      await address('rank', '3')
      await radio('All four ranks').click()
      await address('rank', '0')
      await radio('Rank 1').click()
      await address('rank', null)
      await radio('all').click()
      await address('top', 'all')
      await radio('top').click()
      await address('top', null)
      await page.getByRole('slider', { name: 'how many' }).focus()
      await page.keyboard.press('ArrowRight')
      await address('top', '11')
      await page.keyboard.press('ArrowLeft')
      await address('top', null)
    })

    await check(size, 'presses made one right after the other all count (the page redraws after the address changes)', async () => {
      await radio('All four ranks').click()
      await radio('Rank 1').click()
      await page.getByRole('switch', { name: 'Stripes' }).click()
      await page.getByRole('switch', { name: 'Stripes' }).click()
      await tab('Output').click()
      await tab('Members').click()
      await page.waitForTimeout(1500)
      await address('rank', null)
      await address('stripes', null)
      await address('tab', null)
      await drawn()
    })

    await check(size, 'zoom (6, 12, 24), the overview strip, the layer header, scrolling together', async () => {
      await radio('12 steps in view').click()
      await address('zoom', '12')
      await page.getByRole('button', { name: 'Go to L9' }).click()
      await address('layer', '9')
      const scroller = page.locator('[data-panel][id="charts"] .overflow-auto')
      expect(await scroller.count() === 1, 'the two charts are not in one scrolling area')
      await until(() => scroller.evaluate(e => e.scrollLeft > 0), 'the charts did not scroll to the layer')
      await seen(scroller.getByText('L12', { exact: true }), 'no layer header')
      await radio('24 steps in view').click()
      await address('zoom', '24')
      await page.waitForTimeout(700)
      await shot(size, 'room-zoom-24')
      await radio('6 steps in view').click()
      await page.getByRole('button', { name: 'Go to L0' }).click()
      await address('layer', null)
    })

    await check(size, 'colour: axis, gradient, stripes, second axis as lightness or fade, output colours, the legend always on', async () => {
      const colour = page.getByRole('combobox', { name: 'Colour' })
      expect((await colour.locator('option').count()) >= 2, 'fewer than two colour axes')
      await colour.selectOption({ index: 1 })
      await until(() => param('color') !== null, 'the colour axis is not in the address')
      await colour.selectOption({ index: 0 })
      await page.getByRole('combobox', { name: 'Gradient' }).selectOption({ index: 1 })
      await until(() => param('grad') !== null, 'the gradient is not in the address')
      await page.getByRole('combobox', { name: 'Gradient' }).selectOption({ index: 0 })
      await page.getByRole('switch', { name: 'Stripes' }).click()
      await address('stripes', '1')
      await page.waitForTimeout(600)
      await shot(size, 'room-stripes')
      await page.getByRole('switch', { name: 'Stripes' }).click()
      await address('stripes', null)
      await page.getByRole('button', { name: 'More ▾' }).click()
      await page.getByRole('combobox', { name: 'Second axis', exact: true }).selectOption({ index: 1 })
      await until(() => param('color2') !== null, 'the second axis is not in the address')
      await seen(page.locator('table').filter({ hasText: '↓' }), 'no square legend for two axes')
      await radio('fading').click()
      await until(() => param('fade') !== null, 'the faded value is not in the address')
      await page.waitForTimeout(400)
      await shot(size, 'room-more-colours')
      await radio('lightness').click()
      await address('fade', null)
      await page.getByRole('combobox', { name: 'Second axis', exact: true }).selectOption('none')
      await seen(page.getByRole('combobox', { name: "Output column's colour axis" }), 'no output colour axis')
      await seen(page.getByRole('combobox', { name: 'Shape axis of the 3-D view' }), 'no shape axis')
      await page.keyboard.press('Escape')
      await gone(page.getByRole('combobox', { name: 'Shape axis of the 3-D view' }), 'More did not close')
      await seen(page.getByText('Colour: label'), 'the legend is gone')
    })

    await check(size, 'disagreement outlines on the cluster Sankey', async () => {
      await seen(page.getByText('outlined: nodes holding items that raw space groups differently'), 'no outlines note')
    })

    await check(size, 'the details panel: the lens summary, the report, a node card and its details', async () => {
      await seen(side().getByText('This lens'), 'no lens summary')
      await seen(side().getByText('Report on L12C2'), 'no report on the node')
      await seen(side().getByRole('button', { name: /Write report|Rewrite/ }), 'no write button')
      for (const part of ['Node details', 'Neurons', 'Logit lens']) await seen(side().getByText(part, { exact: true }), `no ${part}`)
      await seen(side().getByText(/surface/i), 'no surface check')
      await seen(side().getByText(/routing/i), 'no routing')
    })

    await check(size, 'Members: the selection, a page at a time, searchable; an item card with its path', async () => {
      await tab('Members').click()
      await seen(tables().getByText('Members of L12C2'), 'no members heading')
      await seen(tables().getByText(/50 of 94/), 'not a page at a time')
      await tables().getByRole('textbox', { name: 'Find a sentence by its text or id' }).fill('garage')
      await seen(tables().getByText(/garage/), 'the search found nothing')
      await tables().getByText(/garage/).first().click()
      await until(() => (param('sel') || '').startsWith('probe:'), 'the item is not selected in the address')
      await seen(tables().getByText('Members of L12C2'), 'the list was lost when an item was picked')
      await seen(side().getByText(/Expert path|experts/i), "no item's expert path")
      await page.waitForTimeout(600)
      await shot(size, 'room-item')
    })

    await check(size, 'a link and a pipeline light; Pipes and hubs', async () => {
      await open(`${TANK}&sel=${encodeURIComponent('L3C1>L4C4')}`)
      await seen(side().getByText(/L3C1/), 'no card for the link')
      await tab('Pipes and hubs').click()
      await seen(tables().getByText(/pipeline/i), 'no pipelines')
      await seen(tables().getByText(/hub/i), 'no hubs')
      await page.getByRole('button', { name: 'P1', exact: true }).first().click()
      await address('sel', 'pipe:P1')
      await page.waitForTimeout(800)
      await shot(size, 'room-pipeline')
    })

    await check(size, "Output: the contingency table with χ² and Cramér's V", async () => {
      await tab('Output').click()
      await address('tab', 'output')
      await seen(tables().getByText(/χ²/), 'no χ²')
      await seen(tables().getByText(/Cramer's V/), "no Cramér's V")
    })

    await check(size, 'Expert fingerprints', async () => {
      await tab('Expert fingerprints').click()
      await address('tab', 'experts')
      await seen(tables().locator('canvas, table, svg'), 'nothing drawn')
      await page.waitForTimeout(1200)
      await shot(size, 'room-fingerprints')
      await tab('Members').click()
      await address('tab', null)
    })

    await check(size, 'the 3-D view: sample size, colour by node or axis, spacing, scale, points, lines, fit', async () => {
      const space = page.locator('[data-panel][id="d3"]')
      await seen(space.locator('canvas'), 'the 3-D view is not drawn')
      await space.getByRole('slider', { name: 'Trajectories' }).focus()
      await page.keyboard.press('Home')
      await seen(space.getByText(/^10 \/ 499$/), 'the sample size did not change')
      await page.keyboard.press('End')
      await seen(space.getByText(/^499 \/ 499$/), 'the sample size did not come back')
      await radio('label').click()
      await radio('node').click()
      for (const control of ['Spacing', 'Scale', 'Points', 'Lines']) await seen(space.getByText(control, { exact: true }), `no ${control}`)
      await space.getByRole('button', { name: 'Fit' }).click()
    })

    await check(size, 'every panel folds to its title line, in the address, and the open ones share the room', async () => {
      await open(`${TANK}&sel=L12C2`)
      // quick clicks, one after the other: none may undo another
      await page.getByRole('button', { name: 'Fold 3-D' }).click()
      await page.getByRole('button', { name: 'Fold the tables' }).click()
      await page.getByRole('button', { name: 'Fold Details' }).click()
      await address('d3', '0')
      await address('fold', 'lower side')
      await until(async () => (await page.locator('[data-panel][id="charts"]').boundingBox()).width > size.width - 60,
        "the charts did not take the details panel's room")
      await page.waitForTimeout(700)
      await shot(size, 'room-charts-only')
      await page.getByRole('button', { name: 'Fold Experts' }).click()
      await address('fold', 'experts lower side')
      await page.waitForTimeout(700)
      await shot(size, 'room-clusters-only')
      await page.getByRole('button', { name: 'Fold Clusters' }).click() // the last one open: the tables open in its place
      await address('fold', 'clusters experts side')
      await page.getByRole('button', { name: 'Open Details' }).click()
      await page.getByRole('button', { name: 'Open Clusters' }).click()
      await page.getByRole('button', { name: 'Open Experts' }).click()
      await page.getByRole('button', { name: 'Open 3-D' }).click()
      await address('fold', null)
      await address('d3', null)
      await drawn()
    })

    await check(size, 'a divider dragged to the edge folds its panel, in the address', async () => {
      await still(tables())
      const lower = await tables().boundingBox()
      await page.mouse.move(lower.x + 300, lower.y - 2)
      await page.mouse.down()
      await page.mouse.move(lower.x + 300, lower.y + lower.height - 4, { steps: 12 })
      await page.mouse.up()
      await address('fold', 'lower')
      await page.getByRole('button', { name: 'Open the tables' }).click()
      await address('fold', null)
    })

    await check(size, 'an address with everything folded still shows the charts', async () => {
      await open(`${TANK}&d3=0&fold=clusters+experts+lower`)
      await seen(page.getByRole('button', { name: 'Fold Clusters' }), 'the charts are folded')
      await seen(page.getByRole('button', { name: 'Open the tables' }), 'the tables are not folded')
    })

    await check(size, 'any panel fills the room and comes back', async () => {
      await open(`${TANK}&sel=L12C2`)
      for (const [name, key] of [['the charts', 'charts'], ['3-D', 'd3'], ['the tables', 'lower'], ['Details', 'side']]) {
        await page.getByRole('button', { name: `Fill the room with ${name}` }).click()
        await address('fill', key)
        await page.waitForTimeout(500)
        if (key === 'charts') await shot(size, 'room-charts-filled')
        await page.getByRole('button', { name: 'Back to the layout' }).click()
        await address('fill', null)
      }
    })

    await check(size, 'exports: PNG and SVG with the recipe, CSV and JSON', async () => {
      const menus = page.getByRole('button', { name: 'Export ▾' })
      await seen(menus, 'fewer than three export menus', 3)
      await menus.first().click()
      for (const kind of ['PNG image', 'SVG drawing', 'CSV table', 'JSON data']) await seen(page.getByRole('button', { name: kind }), `no ${kind}`)
      const saved = page.waitForEvent('download', { timeout: 8000 })
      await page.getByRole('button', { name: 'CSV table' }).click()
      const file = (await saved).suggestedFilename()
      expect(file === 'session_1434a9be_tank-k5-n15_clusters.csv', `the file is ${file}`)
    })

    await check(size, 'the report on the lens, with nothing selected; every sentence in Members', async () => {
      await open(TANK)
      expect(param('sel') === null, 'something is selected')
      await seen(side().getByText('Report on this lens'), 'no report on the lens')
      await seen(side().getByText('Click a node or a flow for its details'), 'no hint for the selection')
      await tab('Members').click()
      await seen(tables().getByText(/^Sentences/), 'not every sentence')
      await shot(size, 'room-lens')
    })

    await check(size, 'a click on a node or a link in either chart selects it, with its card', async () => {
      await open(TANK)
      await page.getByRole('button', { name: 'Fold 3-D' }).click() // room for both charts
      await address('d3', '0')
      const panel = page.locator('[data-panel][id="charts"]')
      await still(panel)
      const click = async (chart, pattern) => {
        const canvas = panel.locator('canvas').nth(chart)
        await canvas.scrollIntoViewIfNeeded()
        const box = await canvas.boundingBox()
        for (const share of [0.5, 0.35, 0.65, 0.2, 0.8]) {
          await page.mouse.click(box.x + 330, box.y + box.height * share)
          await page.waitForTimeout(400)
          if (pattern.test(param('sel') || '')) return param('sel')
        }
        throw new Error(`no click in chart ${chart + 1} selected anything (sel is ${param('sel')})`)
      }
      const node = await click(0, /^L\d+C\d+/)
      await seen(side().getByText(node.split('>')[0]), 'no card for what was clicked in the cluster chart')
      await click(1, /^L\d+E\d+/)
      await page.getByRole('button', { name: 'Open 3-D' }).click()
      await address('d3', null)
    })

    await check(size, 'the step control; a step read through the lens, with how far out it sits', async () => {
      await open(TICKS)
      await radio('Tick 1').click()
      await address('step', '1')
      await radio('Tick 0').click()
      await address('step', '0')
      await seen(page.getByText(/read through the lens/), 'no note of the reading', 1)
      await tab('Members').click()
      await seen(tables().getByText(/Tick 0, read through the lens/), "the members are not the read tick's")
      await page.waitForTimeout(1500)
      await shot(size, 'room-read-tick')
      await radio('Every tick').click()
      await address('step', null)
    })

    await check(size, 'a legacy schema: its charts, and no LLM reports', async () => {
      await open(LEGACY)
      const lens = page.getByRole('combobox', { name: 'Lens' })
      await until(async () => (await lens.inputValue()) === 'legacy:tank_polysemy_k6_n15', 'the picker lost the legacy schema')
      expect((await side().getByText(/Report on/).count()) === 0, 'a legacy schema offers LLM reports')
      await shot(size, 'room-legacy')
    })

    await check(size, "the top bar fits on one line with the room's name and both pickers", async () => {
      await open(`${TANK}&sel=L12C2`)
      const name = page.locator('[title^="Observatory:"]')
      await seen(name, "no room's name in the top bar")
      const bar = name.locator('xpath=..')
      const box = await bar.boundingBox()
      expect(box.height <= 48, `the top bar is ${Math.round(box.height)} pixels tall`)
      expect(await bar.evaluate(e => e.scrollWidth <= e.clientWidth), 'the top bar is wider than the window')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'the page scrolls sideways')
      // nothing in the bar runs into its neighbour, each picker keeps a width that reads, and the name is whole
      const parts = await bar.evaluate(e => [...e.children].map(child => {
        const inner = [...child.querySelectorAll('select')].map(s => s.getBoundingClientRect())
        const own = child.getBoundingClientRect()
        return { left: Math.min(own.left, ...inner.map(r => r.left)), right: Math.max(own.right, ...inner.map(r => r.right)),
          select: inner[0] ? inner[0].width : null }
      }).filter(part => part.right > part.left))
      parts.forEach((part, i) => {
        if (i > 0) expect(part.left >= parts[i - 1].right - 0.5, `part ${i + 1} of the top bar runs into part ${i}`)
        if (part.select !== null) expect(part.select >= 179, `a picker is only ${Math.round(part.select)} pixels wide`)
      })
      expect(await name.locator('span').last().evaluate(e => e.scrollWidth <= e.clientWidth), "the room's name is cut short")
    })

    await check(size, 'a `show` command opens its view where the viewer is, with its folds', async () => {
      await show({ session: 'session_1434a9be', lens: 'tank-k5-n15', sel: 'L5C1', d3: false, fold: ['lower', 'side'] })
      await address('sel', 'L5C1')
      await address('fold', 'lower side')
      await address('d3', '0')
      expect(path() === '/rooms/observatory', `a show from the room opened ${path()}`)
      await seen(page.getByRole('button', { name: 'Open Details' }), 'the details panel is not folded')
      await page.goto(`${APP}/layers?${TANK}`)
      await page.waitForTimeout(2500)
      await show({ session: 'session_1434a9be', lens: 'tank-k5-n15', sel: 'L5C1' })
      await address('sel', 'L5C1')
      expect(path() === '/layers', `a show from Layers opened ${path()}`)
      await show({ session: 'session_1434a9be', lens: 'tank-k5-n15', sel: 'L7C2', workspace: 'observatory' })
      await address('sel', 'L7C2')
      expect(path() === '/rooms/observatory', `a show for the observatory opened ${path()}`)
      await page.getByRole('button', { name: 'Fold Clusters' }).waitFor({ timeout: 20000 })
    })

    await check(size, 'the jump box: lens show <name>', async () => {
      const jump = page.getByRole('combobox', { name: 'Jump to a room' })
      await jump.fill('lens show tank-k5-n15-tuned')
      await jump.press('Enter')
      await address('lens', 'tank-k5-n15-tuned')
      expect(path() === '/rooms/observatory', `the jump box opened ${path()}`)
      await drawn()
    })

    await check(size, "a panel's error stays in its panel", async () => {
      await page.goto(`${APP}/rooms/observatory?session=session_1434a9be&lens=no-such-lens`)
      await page.getByText(/Could not load/).first().waitFor({ timeout: 15000 })
      await seen(page.getByRole('button', { name: 'Fold 3-D' }), 'the room fell with its charts')
      await seen(page.getByRole('combobox', { name: 'Lens' }), 'the top bar fell')
    })

    await check(size, 'the hints when no capture or no lens is chosen', async () => {
      await page.goto(`${APP}/rooms/observatory`)
      await page.getByText('Choose a capture in the top bar.').waitFor({ timeout: 10000 })
      await page.goto(`${APP}/rooms/observatory?session=session_1434a9be`)
      await page.getByText(/Choose a lens in the top bar/).waitFor({ timeout: 10000 })
      await page.getByRole('combobox', { name: 'Lens' }).selectOption('lens:tank-k5-n15')
      await page.getByRole('button', { name: 'Fold Clusters' }).waitFor({ timeout: 20000 })
    })
  }

  // The entrance hall's map: the whole building shows without scrolling, at any window
  for (const size of [...SIZES, { name: '900x1000', width: 900, height: 1000 }]) {
    await page.setViewportSize({ width: size.width, height: size.height })
    await check(size, "the hall's map fits the window", async () => {
      await page.goto(`${APP}/rooms/entrance_hall`)
      const map = page.getByRole('region', { name: 'Map of the institute' })
      const plan = page.getByRole('group', { name: 'Floor plan of the institute' })
      await plan.waitFor({ timeout: 15000 })
      await still(plan)
      expect(await map.evaluate(e => e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1), 'the map scrolls')
      const [outer, drawing] = [await map.boundingBox(), await plan.boundingBox()]
      expect(drawing.y + drawing.height <= outer.y + outer.height + 1, 'the drawing runs off the bottom')
      expect(drawing.height >= 200, `the drawing is only ${Math.round(drawing.height)} pixels tall`)
      await seen(page.getByText('Index'), "the greeter's name is not in the hall")
      await page.screenshot({ path: `/home/emily/OpenLLMRI/screens/new-app/entrance-hall/hall-after-${size.name}.png` })
    })
  }

  // The same lenses in Layers, for the requests the backend refuses there too (what isn't worked out
  // yet answers 404 in both): the observatory may refuse nothing that Layers doesn't
  const refusedIn = async path => {
    failed.length = 0
    for (const query of [`${TANK}&sel=L12C2`, TICKS, LEGACY]) {
      await page.goto(`${APP}${path}?${query}`)
      await page.waitForTimeout(6000)
    }
    return [...new Set(failed)].sort()
  }
  const room = await refusedIn('/rooms/observatory')
  const layers = await refusedIn('/layers')
  const extra = room.filter(request => !layers.includes(request))
  results.push(`both | requests refused in the observatory and not in Layers | ${extra.length ? `FAILED: ${extra.join(', ')}` : `ok (${room.length} refused in both)`}`)
  return { results, refused: room, errors: real([...new Set(errors)]).slice(0, 12) }
}
