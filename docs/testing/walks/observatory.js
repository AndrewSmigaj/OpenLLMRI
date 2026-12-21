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
  const drawn = (least = 2, ms = 8000) => until(async () => (await page.locator('[data-panel][id="charts"] canvas').count()) >= least,
    'the charts are not drawn', ms)
  const open = async (query, charts = 2) => {
    await page.goto(`${APP}/rooms/observatory?${query}`)
    await page.getByRole('button', { name: /Fold Clusters|Open Clusters/ }).waitFor({ timeout: 20000 })
    await drawn(charts, 20000) // a page's first draw gets the time its load gets: on a busy machine either can take many seconds
    await page.waitForTimeout(700)
  }
  const shot = (size, name) => page.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` })
  const radio = name => page.getByRole('radio', { name, exact: true })
  const tab = name => page.getByRole('tab', { name, exact: true })
  const tables = () => page.locator('[data-panel][id="lower"]')
  const side = () => page.locator('[data-panel][id="details"]') // the details, over the tables in the side column
  const space = () => page.locator('[data-panel][id="d3"]')
  // What a hover in the 3-D view says: an item's or a node's lines, or nothing over empty room
  const tipAt = async (x, y) => {
    await page.mouse.move(x, y)
    await page.waitForTimeout(20)
    return page.evaluate(() => [...document.querySelectorAll('div')].filter(d => d.style.position === 'absolute'
      && d.style.display !== 'none' && /Click to (select the node|light its path)/.test(d.innerText)).map(d => d.innerText)[0] ?? null)
  }
  // The 3-D view's camera, as its JSON export's recipe states it
  const cameraNow = async () => {
    const saved = page.waitForEvent('download', { timeout: 8000 })
    await space().getByRole('button', { name: 'Export ▾' }).click()
    await page.getByRole('button', { name: 'JSON data' }).click()
    const stream = await (await saved).createReadStream()
    const chunks = []
    for await (const chunk of stream) chunks.push(chunk)
    return JSON.parse(Buffer.concat(chunks).toString('utf8')).recipe.camera
  }
  // The chart answers a hover a moment late, so a quick scan can read the point before. This finds
  // where the hover that starts with `id` really is, near (x, y), and leaves the mouse on it
  const settleOn = async (id, x, y, step, away) => {
    for (const dx of [0, -step, step, -2 * step]) {
      await page.mouse.move(away.x, away.y)
      await page.waitForTimeout(150)
      await page.mouse.move(x + dx - 1, y)
      await page.waitForTimeout(80)
      await page.mouse.move(x + dx, y)
      await page.waitForTimeout(350)
      if (((await tipAt(x + dx, y)) || '').startsWith(`${id} `)) return { x: x + dx, y }
    }
    throw new Error(`the hover of ${id} was not found again near where it was met`)
  }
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
      const share = page.getByText(/^\d+% drawn$/)
      await seen(share, 'the expert chart does not say what share of the routing its strongest links draw')
      await radio('all').click()
      await address('top', 'all')
      await until(async () => (await share.count()) === 0, 'with every link drawn the chart still names a share')
      await radio('top').click()
      await address('top', null)
      await seen(share, 'the share drawn did not come back with the strongest links')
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

    await check(size, 'the layers in view (7, 13, all), the overview strip, the layer header, scrolling together', async () => {
      await seen(page.getByRole('radiogroup', { name: 'Layers in view' }), 'no control for the layers in view')
      await radio('13 layers in view').click()
      await address('zoom', '12')
      await page.getByRole('button', { name: 'Go to L9' }).click()
      await address('layer', '9')
      const scroller = page.locator('[data-panel][id="charts"] .overflow-auto')
      expect(await scroller.count() === 1, 'the two charts are not in one scrolling area')
      await until(() => scroller.evaluate(e => e.scrollLeft > 0), 'the charts did not scroll to the layer')
      await seen(scroller.getByText('L12', { exact: true }), 'no layer header')
      await radio('All layers in view').click()
      await address('zoom', '24')
      await page.waitForTimeout(700)
      await shot(size, 'room-zoom-24')
      await radio('7 layers in view').click()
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
      await page.getByRole('button', { name: 'More colour settings' }).click()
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

    await check(size, 'after a pipeline is pressed, the charts rest on the layers the address names', async () => {
      await open(`${TANK}&layer=10&tab=routes`)
      await page.getByRole('button', { name: 'P2', exact: true }).first().click()
      await address('sel', 'pipe:P2')
      await page.waitForTimeout(1500)
      const first = await page.evaluate(() => {
        const scroller = document.querySelector('[data-panel][id="charts"] .overflow-auto')
        const [a, b] = scroller.querySelectorAll('.sticky span') // the layer header's first two names
        return Math.round(scroller.scrollLeft / (b.offsetLeft - a.offsetLeft))
      })
      if (String(first) !== param('layer')) throw new Error(`the charts rest on layer ${first}; the address says ${param('layer')}`)
    })

    await check(size, "the selection's own marks are ringed in the 3-D view: a node's, a route's two ends", async () => {
      // read from the chart itself (the dev server's own copy of the chart library names the instance)
      const ringed = () => page.evaluate(async () => {
        const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
        const echarts = await import(/* @vite-ignore */ url)
        const box = [...document.querySelectorAll('[data-panel][id="d3"] div')].find(div => echarts.getInstanceByDom(div))
        const marks = box && (echarts.getInstanceByDom(box).getOption().series ?? []).find(series => series.name === 'selected nodes')
        return marks ? marks.data.map(mark => mark.value[3]).sort().join(' ') : 'not drawn yet'
      })
      let last = ''
      const ringedIs = (want, when) => until(async () => (last = await ringed()) === want, () => `${when}, ringed: "${last}", not "${want}"`, 8000)
      await open(`${TANK}&layer=10`)
      await ringedIs('', 'with nothing selected')
      await open(`${TANK}&layer=10&sel=L13C3`)
      await ringedIs('L13C3', 'a node selected')
      await open(`${TANK}&layer=10&sel=${encodeURIComponent('L13C1>L14C2')}`)
      await ringedIs('L13C1 L14C2', 'a route selected')
      await page.waitForTimeout(1200)
      await shot(size, 'room-route-ringed')
    })

    await check(size, 'the room opens with the terminal folded, and one press opens it', async () => {
      await open(`${TANK}&layer=10`)
      const line = page.getByRole('button', { name: /MUD terminal/ })
      const says = async word => new RegExp(`${word}\\s*$`).test(await line.innerText())
      const height = async () => (await page.locator('[data-panel][id="dock"]').boundingBox()).height
      await until(() => says('open'), 'the terminal is open when the room opens')
      const folded = await height()
      await line.click()
      await until(() => says('fold'), 'a press did not open the terminal')
      const opened = await height()
      if (!(folded <= 30 && opened >= 120)) throw new Error(`the dock is ${folded} px folded and ${opened} px open`)
      await line.click() // folded again, as the room opened
      await until(() => says('open'), 'a second press did not fold the terminal')
    })

    await check(size, 'a press on a legend value shows it alone in both charts and the 3-D view; a second press shows all', async () => {
      const MUTED = '#d6d6d6' // color/scheme.ts: every value but the one shown alone
      // the fills the two charts draw their nodes in, and the 3-D view its cluster marks, read from the charts themselves
      const fills = () => page.evaluate(async () => {
        const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
        const echarts = await import(/* @vite-ignore */ url)
        const inPanel = id => [...document.querySelectorAll(`[data-panel][id="${id}"] div`)].map(div => echarts.getInstanceByDom(div)).filter(Boolean)
        const nodes = chart => (chart?.getOption().series?.[0]?.data ?? []).map(node => String(node.itemStyle?.color))
        const [cluster, expert] = inPanel('charts')
        const marks = (inPanel('d3')[0]?.getOption().series ?? []).find(series => series.name === 'nodes')
        return { cluster: nodes(cluster), expert: nodes(expert), marks: marks ? marks.data.map(mark => String(mark.itemStyle.color)) : [] }
      })
      await open(`${TANK}&layer=10`)
      let before
      await until(async () => (before = await fills()).marks.length > 0 && before.cluster.length > 0 && before.expert.length > 0, 'the charts are not drawn')
      if ([...before.cluster, ...before.expert, ...before.marks].includes(MUTED)) throw new Error('a node is muted with every value shown')
      const scuba = page.getByRole('button', { name: 'scuba', exact: true })
      await scuba.click()
      await address('only', 'scuba')
      let alone
      await until(async () => {
        alone = await fills()
        return alone.cluster.includes(MUTED) && alone.cluster.some(fill => fill !== MUTED) && alone.expert.includes(MUTED)
          && alone.marks.join() !== before.marks.join()
      }, () => `shown alone: ${alone.cluster.filter(fill => fill === MUTED).length} cluster nodes and ${alone.expert.filter(fill => fill === MUTED).length} expert nodes muted; the 3-D marks ${alone.marks.join() === before.marks.join() ? 'did not change' : 'changed'}`)
      if ((await scuba.getAttribute('aria-pressed')) !== 'true') throw new Error("the legend's entry is not marked as pressed")
      await page.waitForTimeout(1200)
      await shot(size, 'room-one-class-alone')
      await scuba.click()
      await address('only', null)
      let again
      await until(async () => JSON.stringify(again = await fills()) === JSON.stringify(before), 'a second press did not bring every colour back')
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

    await check(size, "the 3-D view: colour by node or item, what nearness means, spacing, scale, the clusters' marks, fit; under More the sample size, points, lines", async () => {
      await seen(space().locator('canvas'), 'the 3-D view is not drawn')
      await seen(space().getByText(/Gaps between clusters, and between layers, are not measures/), 'the 3-D view does not say what nearness means')
      await radio('item').click()
      await radio('node').click()
      const spacing = space().getByRole('slider', { name: 'Spacing' })
      const before = await spacing.getAttribute('aria-valuenow')
      await spacing.focus()
      await page.keyboard.press('ArrowRight')
      await until(async () => (await spacing.getAttribute('aria-valuenow')) !== before, 'the spacing did not change')
      await page.keyboard.press('ArrowLeft')
      await until(async () => (await spacing.getAttribute('aria-valuenow')) === before, 'the spacing did not come back')
      await seen(space().getByRole('slider', { name: 'Scale' }), 'no scale')
      const marks = space().getByRole('switch', { name: 'Clusters' })
      await marks.click()
      await until(async () => (await marks.getAttribute('aria-checked')) === 'false', "the clusters' marks did not turn off")
      await marks.click()
      await until(async () => (await marks.getAttribute('aria-checked')) === 'true', "the clusters' marks did not come back")
      await space().getByRole('button', { name: 'More settings of the 3-D view' }).click()
      await page.getByRole('slider', { name: 'Trajectories' }).focus()
      await page.keyboard.press('Home')
      await seen(page.getByText(/^10 \/ 499$/), 'the sample size did not change')
      await page.keyboard.press('End')
      await seen(page.getByText(/^499 \/ 499$/), 'the sample size did not come back')
      await seen(page.getByRole('slider', { name: 'Points' }), 'no point size')
      await seen(page.getByRole('switch', { name: 'Lines' }), 'no lines switch')
      await page.waitForTimeout(300)
      await shot(size, 'room-3d-more')
      await page.keyboard.press('Escape')
      await gone(page.getByRole('slider', { name: 'Trajectories' }), 'More did not close')
      await space().getByRole('button', { name: 'Fit' }).click()
      expect(await page.getByRole('button', { name: 'Fold 3-D' }).locator('..').evaluate(line => line.scrollWidth <= line.clientWidth),
        "the 3-D panel's controls don't fit on its line")
    })

    await check(size, "the 3-D view fills its panel; a cluster's mark says what its node holds, and a click selects the node", async () => {
      await open(TANK)
      await still(space())
      await page.waitForTimeout(1500)
      const box = await space().locator('canvas').last().boundingBox()
      // hover the panel on a grid: where anything is drawn, and the first cluster's mark met
      let [left, right, top, bottom, mark] = [Infinity, -Infinity, Infinity, -Infinity, null]
      for (let y = box.y + 8; y < box.y + box.height - 4; y += 16) {
        for (let x = box.x + 8; x < box.x + box.width - 4; x += 16) {
          const tip = await tipAt(x, y)
          if (!tip) continue
          [left, right, top, bottom] = [Math.min(left, x), Math.max(right, x), Math.min(top, y), Math.max(bottom, y)]
          if (!mark && /Click to select the node/.test(tip)) mark = { x, y, tip }
        }
      }
      const [wide, tall] = [(right - left) / box.width, (bottom - top) / box.height]
      expect(wide >= 0.75 || tall >= 0.75, `the scene takes ${Math.round(100 * wide)}% of the panel's width and ${Math.round(100 * tall)}% of its height`)
      expect(wide >= 0.5 && tall >= 0.5, `the scene takes ${Math.round(100 * wide)}% of the panel's width and ${Math.round(100 * tall)}% of its height`)
      expect(mark, "no cluster's mark was met")
      expect(/^L\d+C\d+ · \d+ items? \(\d+% of the lens\)/.test(mark.tip), `a mark's hover starts: ${mark.tip.slice(0, 60)}`)
      expect(/label: /.test(mark.tip), "a mark's hover doesn't say what the node holds")
      const id = mark.tip.split(' · ')[0]
      const at = await settleOn(id, mark.x, mark.y, 16, { x: box.x + 4, y: box.y + 4 })
      await shot(size, 'room-cluster-hover')
      await page.mouse.click(at.x, at.y)
      await until(() => param('sel') === id, () => `a click on ${id}'s mark left sel at ${param('sel')}`)
      await seen(side().getByText(`Report on ${param('sel')}`), "no report offered on the mark's node")
      await page.mouse.move(box.x + 4, box.y + 4)
      await page.waitForTimeout(700)
      await shot(size, 'room-cluster-picked')
    })

    await check(size, 'the camera follows a change of spread, a zoom by hand stays until Fit, and a turn is kept', async () => {
      await open(TANK)
      await still(space())
      await page.waitForTimeout(1500)
      const box = await space().locator('canvas').last().boundingBox()
      const spacing = space().getByRole('slider', { name: 'Spacing' })
      const spread = async presses => {
        await spacing.focus()
        for (let i = 0; i < presses; i++) await page.keyboard.press('ArrowRight')
        await page.waitForTimeout(900)
      }
      const start = await cameraNow()
      expect(start && start.distance > 0, "the export's recipe has no camera")
      await spread(3)
      const followed = await cameraNow()
      expect(followed.distance > start.distance * 1.02, `a wider spread left the camera at ${followed.distance} (it was at ${start.distance})`)
      await page.mouse.move(box.x + box.width * 0.62, box.y + box.height * 0.5)
      for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, -120); await page.waitForTimeout(80) }
      await page.waitForTimeout(800)
      const zoomed = await cameraNow()
      expect(zoomed.distance < followed.distance * 0.9, `the wheel left the camera at ${zoomed.distance}`)
      await spread(3)
      const held = await cameraNow()
      expect(Math.abs(held.distance - zoomed.distance) < 0.01 * zoomed.distance, `a zoom by hand (${zoomed.distance}) became ${held.distance} when the spread changed`)
      await page.mouse.move(box.x + 4, box.y + 4)
      await page.waitForTimeout(300)
      await shot(size, 'room-3d-zoomed')
      await space().getByRole('button', { name: 'Fit' }).click()
      await page.waitForTimeout(900)
      const fitted = await cameraNow()
      expect(fitted.distance > followed.distance * 1.02, `Fit left the camera at ${fitted.distance}`)
      expect(Math.abs(fitted.alpha - start.alpha) < 0.5 && Math.abs(fitted.beta - start.beta) < 0.5, 'Fit did not put the camera back at its angle')
      // a turn by hand, then a wider spread: the angle is kept
      await page.mouse.move(box.x + box.width / 2, box.y + box.height - 12)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width / 2 + 45, box.y + box.height - 12 - 25, { steps: 8 })
      await page.mouse.up()
      await page.waitForTimeout(1200) // the turn glides to a stop
      const turned = await cameraNow()
      expect(Math.abs(turned.beta - fitted.beta) > 2, 'a drag did not turn the camera')
      // seen from a new side the scene sits elsewhere on the panel: the camera has followed the turn
      expect(Math.abs(turned.distance - fitted.distance) > 0.001 * fitted.distance, 'the camera did not frame the scene again after a turn')
      await spread(2)
      const after = await cameraNow()
      expect(Math.abs(after.beta - turned.beta) < 0.5 && Math.abs(after.alpha - turned.alpha) < 0.5,
        `a wider spread moved the camera's angle from ${turned.alpha}, ${turned.beta} to ${after.alpha}, ${after.beta}`)
      expect(Math.abs(after.distance - turned.distance) > 0.001 * turned.distance, 'the camera did not follow the spread after a turn')
      await page.mouse.move(box.x + 4, box.y + 4)
      await page.waitForTimeout(300)
      await shot(size, 'room-3d-turned')
    })

    await check(size, "a cluster with a written report gives the report's headline on hover", async () => {
      const listed = await (await page.request.get('http://localhost:8000/api/sessions/session_1434a9be/lenses/tank-k5-n15/cards')).json()
      const headlines = new Map(listed.cards.filter(card => /^L\d+C\d+$/.test(card.card_id) && card.title).map(card => [card.card_id, card.title]))
      expect(headlines.size > 0, 'the lens has no node with a written report')
      await open(`${TANK}&layer=10`) // layers 10 to 15: the nodes of L12 and L13 have reports
      await still(space())
      await page.waitForTimeout(1500)
      const box = await space().locator('canvas').last().boundingBox()
      let met = null
      // a step fine enough that no mark falls between two points
      scan: for (let y = box.y + 6; y < box.y + box.height - 4; y += 9) {
        for (let x = box.x + 6; x < box.x + box.width - 4; x += 9) {
          const tip = await tipAt(x, y)
          const id = tip && /Click to select the node/.test(tip) ? tip.split(' · ')[0] : null
          if (id && headlines.has(id)) { met = { x, y, id, lines: tip.split('\n') }; break scan }
        }
      }
      expect(met, 'no mark of a node with a written report was met')
      expect(met.lines[1] === headlines.get(met.id), `${met.id}'s hover says "${met.lines[1]}" under its name, not "${headlines.get(met.id)}"`)
      await settleOn(met.id, met.x, met.y, 9, { x: box.x + 4, y: box.y + 4 })
      await shot(size, 'room-cluster-headline')
      await page.mouse.move(box.x + 4, box.y + 4)
    })

    await check(size, 'every panel folds to its title line, in the address, and the open ones share the room', async () => {
      await open(`${TANK}&sel=L12C2`)
      // quick clicks, one after the other: none may undo another
      await page.getByRole('button', { name: 'Fold 3-D' }).click()
      await page.getByRole('button', { name: 'Fold the tables' }).click()
      await page.getByRole('button', { name: 'Fold Details and tables' }).click()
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
      await page.getByRole('button', { name: 'Fold Clusters' }).click() // the last one open: the 3-D view opens in its place
      await address('fold', 'clusters experts lower side')
      await address('d3', null)
      await seen(space().locator('canvas'), 'the 3-D view did not open in the place of the charts')
      await page.getByRole('button', { name: 'Fold 3-D' }).click() // and the charts open in the place of the 3-D view
      await address('fold', 'lower side')
      await address('d3', '0')
      await page.getByRole('button', { name: 'Open Details and tables' }).click()
      await page.getByRole('button', { name: 'Open the tables' }).click()
      await page.getByRole('button', { name: 'Open 3-D' }).click()
      await address('fold', null)
      await address('d3', null)
      await drawn()
    })

    await check(size, 'a divider dragged to the edge folds its panel, in the address', async () => {
      await still(tables())
      const lower = await tables().boundingBox()
      await page.mouse.move(lower.x + lower.width / 2, lower.y - 2)
      await page.mouse.down()
      await page.mouse.move(lower.x + lower.width / 2, lower.y + lower.height - 4, { steps: 12 })
      await page.mouse.up()
      await address('fold', 'lower')
      await page.getByRole('button', { name: 'Open the tables' }).click()
      await address('fold', null)
      // the 3-D view's, to the bottom of the stack
      await still(space())
      const d3 = await space().boundingBox()
      await page.mouse.move(d3.x + d3.width / 2, d3.y - 2)
      await page.mouse.down()
      await page.mouse.move(d3.x + d3.width / 2, d3.y + d3.height - 4, { steps: 12 })
      await page.mouse.up()
      await address('d3', '0')
      await page.getByRole('button', { name: 'Open 3-D' }).click()
      await address('d3', null)
    })

    await check(size, 'an address with the charts and the 3-D view folded still shows the charts', async () => {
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
        if (key === 'charts') { await page.waitForTimeout(1500); await shot(size, 'room-charts-filled') } // the charts redraw at their new width
        if (key === 'd3') { await page.waitForTimeout(1500); await shot(size, 'room-3d-filled') }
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
      await seen(page.getByRole('button', { name: 'Open Details and tables' }), 'the side column is not folded')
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
