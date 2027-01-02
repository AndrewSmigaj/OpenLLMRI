// The observatory's walk: every line of the new app's checklist for the observatory (docs/architecture/
// plan.md "The new app's checklist"), in a real browser against the real backend, at desktop and
// laptop sizes, with pictures into screens/new-app/observatory/new/; then the entrance hall's map at
// three window sizes. Run it with the Playwright tool's
// "run code" call (filename: this file) while the backend (no model needed) and the app are up. It
// reads three lenses that are in this lake: a saved lens with its validation and node details, a lens
// on an agent's ticks with a reading of another tick, and a legacy schema; and, for the attention row,
// the framing capture's lens with its lens on attention's write; and, for what attention brought to an
// expert, the tank lens's own record; and, for a lens of designed values (docs/plans/
// designed-value-lenses.md, step 4), the two the workshop's walk leaves on the tank capture: a mass-mean
// lens on the label's five values and a logistic one on two of them. It changes nothing in the lake: it
// starts no job and writes no report. Its `show` commands reach every open app, so close
// other windows of the app first. It returns one line per check: ok, or what went wrong.
async (page) => {
  const APP = 'http://localhost:5173'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/observatory/new'
  const TANK = 'session=session_1434a9be&lens=tank-k5-n15'
  const LEGACY = 'session=session_1434a9be&lens=tank_polysemy_k6_n15&legacy=1'
  const TICKS = 'session=session_b629b6c5&lens=friend-foe-t1'
  const FRAMING = 'session=session_673360a5&lens=framing-k4-auto-levels'
  const FRAMING_ROW = 'framing-k4-auto-levels-attention' // the framing capture's lens on attention's write
  const API = 'http://localhost:8000'
  const TANK_SESSION = 'session_1434a9be'
  // lenses of designed values on the tank capture: on the label's five values (499 items), and on two of them (199)
  // the capture's kept lenses of designed values (`/cluster` OP-L13 builds them): mass-mean on the label's
  // five values, mass-mean on the register's three, logistic regression on the label; and the lens on
  // attention's write that holds the same items
  const VALUES = { whole: 'tank-label-mass-mean', few: 'tank-register-mass-mean', logistic: 'tank-label-logistic', row: 'tank-k5-n15-attention' }
  const valuesLens = name => `session=${TANK_SESSION}&lens=${name}`
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const results = []
  const notes = [] // what a line measured, for the report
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
  // The layer the charts stand at: their sideways position, in columns (the layer header's first two names give a column's width)
  const chartsArea = () => page.locator('[data-panel][id="charts"] .overflow-auto')
  const standsAt = () => chartsArea().evaluate(scroller => {
    const [a, b] = scroller.querySelectorAll('.sticky span')
    return a && b ? Math.round(scroller.scrollLeft / (b.offsetLeft - a.offsetLeft)) : null
  })
  // The charts at rest on a layer: found there twice, most of a second apart
  const restsAt = async (layer, ms = 8000) => {
    let last = null
    await until(async () => {
      const before = last
      last = await standsAt()
      if (before === layer && last === layer) return true
      await page.waitForTimeout(700)
      return false
    }, () => `the charts rest on layer ${last}, not ${layer}; the address says ${param('layer') ?? 0}`, ms)
  }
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
  // The node a 3-D hover is of: its id line may come second, under the node's written name
  const markId = tip => ((tip || '').split('\n').find(line => /^L\d+C\d+ · /.test(line)) || '').split(' · ')[0] || null
  // What a hover over one of the two charts says, with its box: the summary every hover of the room gives
  const chartTipAt = async (x, y) => {
    await page.mouse.move(x - 1, y)
    await page.waitForTimeout(60)
    await page.mouse.move(x, y)
    await page.waitForTimeout(380)
    return page.evaluate(() => {
      const box = [...document.querySelectorAll('body > div')].find(d => / of the lens\)| of L\d+[CE]\d+\)/.test(d.innerText || '')
        && Number(getComputedStyle(d).opacity) > 0.5)
      if (!box) return null
      const frame = box.getBoundingClientRect()
      return { lines: box.innerText.split('\n').map(line => line.trim()).filter(Boolean),
        whole: frame.left >= 0 && frame.top >= 0 && frame.right <= window.innerWidth && frame.bottom <= window.innerHeight }
    })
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
  // where the hover of the node `id` really is, near (x, y), and leaves the mouse on it
  const settleOn = async (id, x, y, step, away) => {
    for (const dx of [0, -step, step, -2 * step]) {
      await page.mouse.move(away.x, away.y)
      await page.waitForTimeout(150)
      await page.mouse.move(x + dx - 1, y)
      await page.waitForTimeout(80)
      await page.mouse.move(x + dx, y)
      await page.waitForTimeout(350)
      if (markId(await tipAt(x + dx, y)) === id) return { x: x + dx, y }
    }
    throw new Error(`the hover of ${id} was not found again near where it was met`)
  }
  // a request the backend refused is logged by the browser as an error too; those are listed apart
  const real = list => list.filter(text => !text.startsWith('Failed to load resource'))
  const ONLY = null // a pattern, for a second look at one part: only the checks whose line matches are run
  const check = async (size, line, run) => {
    if (ONLY && !ONLY.test(line)) return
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

    await check(size, 'the strip of layers: every chip shows its whole label', async () => {
      const strip = page.getByRole('navigation', { name: 'Layers' })
      await seen(strip.getByRole('button', { name: 'Go to Output' }), 'no strip of layers')
      const cut = await strip.getByRole('button').evaluateAll(chips => chips
        .filter(chip => chip.scrollWidth > chip.clientWidth)
        .map(chip => `${chip.title} (${chip.scrollWidth} px of text in ${chip.clientWidth})`))
      expect(cut.length === 0, `cut short: ${cut.join(', ')}`)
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
      await until(async () => (await radio('The expert network').getAttribute('aria-checked')) === 'true', "an expert pipeline chosen, the tab is not on the experts' network")
      await seen(side().getByText('Report on the expert network'), "no report on the expert network for an expert pipeline")
      await page.waitForTimeout(800)
      await shot(size, 'room-pipeline')
    })

    await check(size, "a cluster pipeline's chip lights its members, rings its chain in the 3-D view and marks the expert pipeline they keep", async () => {
      const network = await (await page.request.get('http://localhost:8000/api/sessions/session_1434a9be/lenses/tank-k5-n15/network')).json()
      const first = network.pipelines[0]
      const all = new Map(network.expert_pipelines.map(expert => [expert.id, expert.share]))
      const kept = first.experts.map(expert => ({ id: expert.id, gap: expert.share - all.get(expert.id) })).sort((a, b) => b.gap - a.gap)[0]
      expect(kept && kept.gap >= 0.15, `${first.id} keeps no expert pipeline far more than all items do: the walk needs one that does`)
      await open(`${TANK}&layer=${first.layers[0]}`)
      const chips = page.locator('[data-panel][id="charts"]').getByRole('button', { name: /^CP\d+$/ })
      await seen(chips, 'no cluster pipeline chips on the cluster chart', Math.min(6, network.pipelines.length))
      expect(await chips.count() === Math.min(6, network.pipelines.length), `${await chips.count()} cluster chips for ${network.pipelines.length} pipelines`)
      await page.getByRole('button', { name: first.id, exact: true }).first().click()
      await address('sel', `pipe:${first.id}`)
      await seen(side().getByText(`cluster pipeline ${first.id}`), 'the details do not name the cluster pipeline')
      await seen(side().getByText('Report on the network of latent space'), 'no report on the network of latent space')
      await seen(tables().getByText(new RegExp(`Members of cluster pipeline ${first.id}`)), 'Members does not list the pipeline\'s members')
      const marked = page.locator('[data-panel][id="charts"] button[data-marked]')
      await seen(marked, 'no expert chip is marked')
      expect((await marked.allInnerTexts()).join(' ') === kept.id, `marked: ${(await marked.allInnerTexts()).join(' ')}, not ${kept.id}`)
      expect(/of all items/.test(await marked.first().getAttribute('title')), "the marked chip's hover does not give the two shares")
      // the chain's nodes in view are ringed (the 3-D view draws the layers in view)
      const drawnLayers = await page.evaluate(async () => {
        const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
        const echarts = await import(/* @vite-ignore */ url)
        const box = [...document.querySelectorAll('[data-panel][id="d3"] div')].find(div => echarts.getInstanceByDom(div))
        const marks = box && (echarts.getInstanceByDom(box).getOption().series ?? []).find(series => series.name === 'selected nodes')
        return marks ? marks.data.map(mark => mark.value[3]) : null
      })
      const chain = first.layers.map((layer, i) => `L${layer}C${first.nodes[i]}`)
      expect(drawnLayers && drawnLayers.length > 0, 'no node is ringed for the cluster pipeline')
      expect(drawnLayers.every(id => chain.includes(id)), `ringed: ${drawnLayers.join(' ')}; the chain is ${chain.join(' ')}`)
      await page.waitForTimeout(1200)
      await shot(size, 'room-cluster-pipeline')
      // an expert pipeline chosen marks the cluster pipelines that keep it
      await page.getByRole('button', { name: kept.id, exact: true }).first().click()
      await address('sel', `pipe:${kept.id}`)
      await until(async () => (await marked.allInnerTexts()).includes(first.id), `${kept.id} chosen, ${first.id}'s chip is not marked`)
    })

    await check(size, "Pipes and hubs: the network of latent space beside the expert network, each with its report", async () => {
      const network = await (await page.request.get('http://localhost:8000/api/sessions/session_1434a9be/lenses/tank-k5-n15/network')).json()
      await open(`${TANK}&tab=routes&layer=10`)
      await until(async () => (await radio('The network of latent space').getAttribute('aria-checked')) === 'true', 'with nothing selected the tab is not on latent space')
      await seen(tables().getByText(/^Cluster pipelines/), 'no cluster pipelines')
      await seen(tables().getByText(/^Meetings/), 'no meetings')
      await seen(tables().getByText(/^Cluster hubs/), 'no cluster hubs')
      const matrix = tables().getByRole('table', { name: 'Cluster pipelines against expert pipelines' })
      await seen(matrix, 'no table of cluster pipelines against expert pipelines')
      expect(await matrix.locator('tbody tr').count() === network.pipelines.length + 1, 'the table does not have a row per cluster pipeline and one for all items')
      await seen(side().getByText('Report on the network of latent space'), "no report on the network of latent space in the details")
      await seen(side().getByText('Report on the expert network'), "no report on the expert network in the details")
      await page.waitForTimeout(600)
      await shot(size, 'room-network-tab')
      const meeting = network.meetings[0]
      await tables().getByText(meeting.id, { exact: true }).click()
      await address('sel', `L${meeting.layer}C${meeting.node}`)
      await seen(side().getByText(`Report on L${meeting.layer}C${meeting.node}`), "a meeting's node has no card")
      await tables().getByText(network.pipelines[1].id, { exact: true }).first().click()
      await address('sel', `pipe:${network.pipelines[1].id}`)
      await radio('The expert network').click()
      await seen(tables().getByText(/^Pipelines \(/), "the experts' side shows no expert pipelines")
      await seen(tables().getByText(/^Experts involved/), "the experts' side shows no experts involved")
      expect(param('sel') === `pipe:${network.pipelines[1].id}`, 'the switch changed the selection')
      await gone(tables().getByText(/^Meetings/), "the experts' side still shows the meetings")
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

    await check(size, "clusters against experts over the fingerprint: the selection's rows beside every item, layer by layer; one press sets the fingerprint against every item", async () => {
      await open(`${TANK}&tab=experts&layer=10&sel=L13C1`)
      const cross = tables().getByRole('region', { name: 'Clusters against experts' })
      await seen(cross.getByText('every item', { exact: true }), 'no row for every item')
      const rows = () => cross.locator('tbody tr').evaluateAll(list => list.map(row => [...row.children].map(cell => cell.textContent.trim())))
      const layerNow = () => cross.locator('[aria-live]').innerText()
      expect(await layerNow() === 'L13', `the table opens at ${await layerNow()}, not the selection's layer`)
      let table = await rows()
      expect(table.length === 2 && table[1][0].startsWith('C1'), `at its own layer the node's items sit in ${table.slice(1).map(row => row[0]).join(', ')}`)
      expect(table[0][table[0].length - 1] === '499' && table[1][table[1].length - 1] === '191', `items: ${table.map(row => row[row.length - 1]).join(', ')}`)
      await cross.getByRole('button', { name: 'The next layer' }).click()
      await until(async () => (await layerNow()) === 'L14', 'the next layer was not shown')
      table = await rows()
      expect(table.length > 2, "a layer on, the node's items still sit in one cluster")
      expect(table.slice(1).reduce((sum, row) => sum + Number(row[row.length - 1]), 0) === 191, "the rows do not hold the node's 191 items")
      await cross.getByRole('button', { name: /^C\d+$/ }).first().click() // a row's name selects its node
      await until(() => /^L14C\d+$/.test(param('sel') || ''), `a row's name selected ${param('sel')}`, 4000)
      const press = tables().getByRole('button', { name: 'minus every item' })
      await seen(press, 'no press for the fingerprint against every item')
      await press.click()
      await gone(press, 'the press stayed after it was used')
      await until(async () => (await tables().locator('select').nth(1).inputValue()) === 'all', 'the fingerprint is not set against every item')
      await page.waitForTimeout(1200)
      await shot(size, 'room-fingerprints-against')
      await open(`${TANK}&tab=experts&layer=12`)
      await seen(cross.getByText('every item', { exact: true }), 'no row for every item with nothing selected')
      expect(await layerNow() === 'L12', `with nothing selected the table opens at ${await layerNow()}, not the first layer in view`)
      expect((await rows()).length === 6, 'with nothing selected the table does not have a row per cluster')
      await page.waitForTimeout(800)
      await shot(size, 'room-fingerprints-table')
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
      expect(mark.tip.split('\n').some(line => /^L\d+C\d+ · \d+ items? \(\d+% of the lens\)/.test(line)), `a mark's hover says: ${mark.tip.slice(0, 80)}`)
      expect(/label: /.test(mark.tip), "a mark's hover doesn't say what the node holds")
      const id = markId(mark.tip)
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
          const id = tip && /Click to select the node/.test(tip) ? markId(tip) : null
          if (id && headlines.has(id)) { met = { x, y, id, lines: tip.split('\n') }; break scan }
        }
      }
      expect(met, 'no mark of a node with a written report was met')
      expect(met.lines[0] === headlines.get(met.id), `${met.id}'s hover starts with "${met.lines[0]}", not its written name "${headlines.get(met.id)}"`)
      expect(met.lines[1].startsWith(`${met.id} · `), `${met.id}'s hover says "${met.lines[1]}" under its name, not what it is`)
      await settleOn(met.id, met.x, met.y, 9, { x: box.x + 4, y: box.y + 4 })
      await shot(size, 'room-cluster-headline')
      await page.mouse.move(box.x + 4, box.y + 4)

      // the same summary on a bar and a band of each chart, its box whole inside the window
      const charts = await page.locator('[data-panel][id="charts"] canvas').evaluateAll(list => list.map(canvas => {
        const frame = canvas.getBoundingClientRect()
        return { top: frame.top, height: frame.height }
      }))
      const panel = await page.locator('[data-panel][id="charts"]').boundingBox()
      const found = {}
      for (const [name, chart] of [['cluster', charts[0]], ['expert', charts[1]]]) {
        await page.mouse.move(panel.x + 4, panel.y + 4) // the other chart's box goes before this one is read
        await page.waitForTimeout(700)
        for (const part of [0.5, 0.3, 0.7, 0.15, 0.85]) {
          const y = chart.top + chart.height * part
          for (let x = panel.x + 12; x < panel.x + panel.width - 12 && !(found[`${name} bar`] && found[`${name} band`] && (name === 'expert' || found.named)); x += 7) {
            const tip = await chartTipAt(x, y)
            if (!tip) continue
            expect(tip.whole, `a hover's box passes the window's edge: ${tip.lines[0]}`)
            const at = tip.lines.findIndex(line => / of the lens\)| of L\d+[CE]\d+\)/.test(line))
            if (!(name === 'cluster' ? /^L\d+C/ : /^L\d+E/).test(tip.lines[at])) continue // not this chart's box
            const kind = tip.lines[at].includes(' → ') ? 'band' : 'bar'
            expect(tip.lines.slice(at + 1).some(line => line.startsWith('label: ')), `a ${name} ${kind}'s hover doesn't say what it holds: ${tip.lines.join(' / ')}`)
            found[`${name} ${kind}`] = tip.lines[at]
            if (name === 'cluster' && kind === 'bar' && at === 1) {
              const id = tip.lines[1].split(' · ')[0]
              expect(tip.lines[0] === headlines.get(id), `${id}'s bar says "${tip.lines[0]}" first, not its written name "${headlines.get(id)}"`)
              if (!found.named) await shot(size, 'room-bar-hover-named')
              found.named = id
            }
          }
        }
      }
      await page.mouse.move(panel.x + 4, panel.y + 4)
      for (const want of ['cluster bar', 'cluster band', 'expert bar', 'expert band', 'named']) expect(found[want], `no hover met for: ${want}`)
      expect(/^L\d+C\d+ · \d+ items? \(\d+% of the lens\)$/.test(found['cluster bar']), `a cluster bar: ${found['cluster bar']}`)
      expect(/^L\d+C\d+ → L\d+C\d+ · \d+ items? \(\d+% of L\d+C\d+, \d+% of L\d+C\d+\)$/.test(found['cluster band']), `a cluster band: ${found['cluster band']}`)
      expect(/^L\d+E\d+ · \d+ items? \(\d+% of the lens\)$/.test(found['expert bar']), `an expert bar: ${found['expert bar']}`)
      expect(/^L\d+E\d+ → L\d+E\d+ · \d+ items? /.test(found['expert band']), `an expert band: ${found['expert band']}`)
    })

    await check(size, "no control of a panel's own lines is cut at the panel's edge, with a cluster pipeline chosen and the pipes and hubs open", async () => {
      await open(`${TANK}&tab=routes&layer=10&sel=pipe:CP1`)
      await seen(tables().getByText(/^Cluster pipelines/), 'no cluster pipelines')
      await page.waitForTimeout(800)
      const cut = await page.evaluate(() => {
        const out = []
        for (const panel of document.querySelectorAll('[data-panel]')) {
          const frame = panel.getBoundingClientRect()
          for (const control of panel.querySelectorAll('button, [role=radio], [role=tab], select')) {
            const box = control.getBoundingClientRect()
            if (!box.width) continue
            const scroller = control.closest('.overflow-auto, .overflow-x-auto, .overflow-y-auto')
            if (scroller && scroller !== panel && panel.contains(scroller)) continue // inside a scrolling area: reached by scrolling
            if (box.right > frame.right + 1 || box.left < frame.left - 1) out.push(`${panel.id}: ${(control.getAttribute('aria-label') || control.textContent).trim().slice(0, 30)}`)
          }
        }
        return out
      })
      expect(cut.length === 0, `cut at a panel's edge: ${cut.join('; ')}`)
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

    await check(size, 'the view narrowed to chosen values: both charts, the 3-D view and the lists hold the kept items alone; every item again', async () => {
      // what the two charts hold at the first layer and at one node, and the 3-D view's points, read from the charts themselves
      const held = () => page.evaluate(async () => {
        const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
        const echarts = await import(/* @vite-ignore */ url)
        const inPanel = id => [...document.querySelectorAll(`[data-panel][id="${id}"] div`)].map(div => echarts.getInstanceByDom(div)).filter(Boolean)
        const nodes = chart => chart?.getOption().series?.[0]?.data ?? []
        const atFirst = (chart, kind) => nodes(chart).filter(node => new RegExp(`^L0${kind}\\d+$`).test(node.name)).reduce((sum, node) => sum + node.value, 0)
        const [cluster, expert] = inPanel('charts')
        const points = (inPanel('d3')[0]?.getOption().series ?? []).find(series => series.name === 'items')
        return { cluster: atFirst(cluster, 'C'), expert: atFirst(expert, 'E'), points: points ? points.data.length : 0,
          node: nodes(cluster).find(node => node.name === 'L12C2')?.value ?? 0 }
      })
      const LAYERS = 7 // the layers in view, each with a point for every item the 3-D view draws
      await open(`${TANK}&layer=10&top=all`) // every link drawn, so the expert chart holds every expert
      const control = page.getByRole('button', { name: 'Items: the items the view holds' })
      await until(async () => /Items: all 499/.test(await control.textContent()), 'the control does not say that every item is shown')
      let whole
      await until(async () => (whole = await held()).cluster === 499 && whole.expert === 499 && whole.points > 0,
        () => `with every item shown the charts hold ${whole.cluster} and ${whole.expert} items at the first layer`)
      await control.click()
      await seen(page.getByRole('group', { name: /^label/ }), "the control does not list the label's values")
      await page.getByRole('button', { name: /^scuba \d+$/ }).click()
      await address('keep', 'label:scuba')
      await page.waitForTimeout(500)
      await shot(size, 'room-narrowed-control')
      await page.keyboard.press('Escape')
      const said = /Items: (\d+) of 499 · label: scuba/.exec(await control.textContent())
      expect(said, `the control reads "${await control.textContent()}"`)
      const kept = Number(said[1])
      expect(kept > 50 && kept < 499, `${kept} items kept`)
      let now
      await until(async () => (now = await held()).cluster === kept && now.expert === kept && now.points === kept * LAYERS,
        () => `${kept} items kept, and the charts hold ${now.cluster} and ${now.expert} at the first layer, the 3-D view ${now.points} points over ${LAYERS} layers`)
      expect(now.node > 0 && now.node < whole.node, `L12C2 holds ${now.node} of its ${whole.node} items`)
      await tab('Members').click()
      await seen(tables().getByText(String(kept), { exact: true }), () => `the list does not hold the ${kept} kept sentences`)
      expect((await tables().getByText(/^aquarium$/i).count()) === 0, 'an item left out is listed')
      await shot(size, 'room-narrowed')
      // a node's members and its share are the kept items'
      await open(`${TANK}&layer=10&keep=label:scuba&sel=L12C2`)
      await seen(tables().getByText('Members of L12C2'), 'no members heading')
      await seen(tables().getByText(String(now.node), { exact: true }), () => `the list does not hold the node's ${now.node} kept members`)
      const share = `Cov ${Math.round(100 * now.node / kept)}%` // the node's share of the items shown
      await until(async () => (await side().innerText()).replace(/\s+/g, ' ').includes(share), () => `the node's card does not read "${share}"`)
      // what stays the whole lens's says so in its place
      await tab('Pipes and hubs').click()
      await seen(tables().getByRole('note'), 'the pipes and hubs do not say they are worked out on every item')
      // the fingerprint is the kept items', counted by the backend: here the selected node's kept members
      const printed = page.waitForResponse(r => /\/fingerprint\?/.test(r.url()) && /[?&]keep=/.test(r.url()), { timeout: 8000 })
      await tab('Expert fingerprints').click()
      const print = await (await printed).json()
      expect(print.n_items === now.node, `the fingerprint of L12C2 is of ${print.n_items} items, and the node holds ${now.node} of the items shown`)
      await seen(tables().getByRole('note').filter({ hasText: 'The fingerprint below is of the items shown.' }), 'the fingerprint does not say it is of the items shown')
      await seen(tables().getByRole('option', { name: 'every item shown', exact: true }), 'the fingerprint still offers every item of the lens')
      await shot(size, 'room-narrowed-fingerprint')
      // all four ranks are drawn for the kept items: at the first layer the backend's bars hold their whole weight, one
      // for each item (the chart gives a bar of less than one item's weight one item's height, so its own sum runs over)
      const weighed = page.waitForResponse(r => /\/expert-flows\?/.test(r.url()) && /rank=0/.test(r.url()) && /[?&]keep=/.test(r.url()), { timeout: 20000 })
      await open(`${TANK}&layer=10&top=all&rank=0&keep=label:scuba`)
      const first = (await (await weighed).json()).nodes.filter(node => node.layer === 0)
      const weight = first.reduce((sum, node) => sum + node.count, 0)
      expect(Math.abs(weight - kept) < 0.05, `at all four ranks the backend's first layer holds a weight of ${weight}, and ${kept} items are shown`)
      let ranks
      await until(async () => (ranks = await held()).expert > kept - 0.05 && ranks.expert <= kept + first.length && ranks.cluster === kept,
        () => `at all four ranks the expert chart holds ${ranks.expert} at the first layer, and ${kept} items are shown`)
      expect((await page.getByRole('status').filter({ hasText: 'cannot be narrowed' }).count()) === 0, 'all four ranks still say they cannot be narrowed')
      await shot(size, 'room-narrowed-all-ranks')
      // an expert there lists its kept members at any of the four ranks, and its card gives their mean weight
      await open(`${TANK}&layer=10&rank=0&keep=label:scuba&sel=L12E13`)
      await seen(tables().getByText('Members of L12E13'), "no heading for the expert's members")
      const any = await (await page.request.get('http://localhost:8000/api/sessions/session_1434a9be/lenses/tank-k5-n15/members?layer=12&expert=13&rank=0&limit=1&keep=label:scuba')).json()
      expect(any.total > 0 && any.total < kept, `the backend lists ${any.total} kept members of L12E13 at any rank`)
      await seen(tables().getByText(new RegExp(`(^|of )${any.total}$`)), () => `the list does not hold the expert's ${any.total} kept members`)
      await until(async () => /Weight \d+%/.test((await side().innerText()).replace(/\s+/g, ' ')), "a narrowed expert's card does not give the kept items' mean weight")
      await open(`${TANK}&layer=10&keep=label:scuba&sel=L12C2`)
      // every item again, in one press
      await page.getByRole('button', { name: 'Show every item', exact: true }).click()
      await address('keep', null)
      await until(async () => (now = await held()).cluster === 499, () => `every item again, and the cluster chart holds ${now.cluster}`)
      // a choice no item has
      await page.goto(`${APP}/rooms/observatory?${TANK}&layer=10&keep=${encodeURIComponent('label:scuba;register:no-such-value')}`)
      await until(async () => /Items: \d+ of 499 · label: scuba$/.test((await control.textContent()).replace(/\s*▾$/, '')),
        "a value the lens does not have was kept in the control's line", 20000)
      await page.goto(`${APP}/rooms/observatory?session=session_6e485e10&lens=animals-k8-n15-tuned&layer=10&keep=${encodeURIComponent('label:bird;habitat:sea;movement:crawls')}`)
      await seen(page.getByRole('status').filter({ hasText: 'No item of the lens has these values.' }), 'an empty choice does not say that nothing is kept', 2)
      await until(async () => /Items: 0 of 524/.test(await control.textContent()), 'the control does not say that no item is shown')
    })

    await check(size, "a narrowed view's output column gives the kept items' make-up on every output axis", async () => {
      // the friend-or-foe run's unknown answers: four of friends and four of foes in the whole lens, so with the
      // friends kept their ground truth is one value, which only a count of the kept items can say
      await page.goto(`${APP}/rooms/observatory?${TICKS}&layer=18&keep=label:friend&sel=${encodeURIComponent('Generated:unknown')}`)
      let card = ''
      await until(async () => /Output · Ground_truth friend 100%/i.test(card = (await side().innerText()).replace(/\s+/g, ' ')),
        () => `the unknown answers' card does not give the kept items' ground truth: ${card.slice(0, 200)}`, 40000)
      expect(/Tokens 4 /.test(card), `the card does not hold the four kept items: ${card.slice(0, 120)}`)
      await shot(size, 'room-narrowed-output')
    })

    await check(size, 'a value shown alone can be turned into the narrowing: the rest left out where it was greyed', async () => {
      await open(`${TANK}&layer=10&only=septic`)
      await page.getByRole('button', { name: 'leave the rest out', exact: true }).click()
      await address('keep', 'label:septic')
      await address('only', null)
      await gone(page.getByRole('button', { name: 'leave the rest out', exact: true }), 'the press stays with no value shown alone')
      await seen(page.getByRole('button', { name: 'Show every item', exact: true }), 'no press to show every item again')
      await page.waitForTimeout(900)
      await shot(size, 'room-narrowed-from-legend')
    })

    await check(size, 'an axis of many values gets a box that filters its buttons', async () => {
      await open('session=session_6e485e10&lens=animals-k8-n15-tuned&layer=10')
      await page.getByRole('button', { name: 'Items: the items the view holds' }).click()
      const order = page.getByRole('group', { name: /^order/ })
      await seen(order, "the control does not list the order's values")
      const many = await order.getByRole('button', { pressed: false }).count()
      expect(many > 100, `the order lists ${many} values`)
      await shot(size, 'room-narrowed-many-values')
      await order.getByRole('searchbox', { name: 'Find a value of order' }).fill('passer')
      await until(async () => (await order.getByRole('button', { pressed: false }).count()) === 1, 'the box did not filter the values')
      await order.getByRole('button', { name: /^Passeriformes \d+$/ }).click()
      await address('keep', 'order:Passeriformes')
      await page.keyboard.press('Escape')
      await drawn()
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

    await check(size, 'the note above the 3-D picture: each part that shows is whole, and what shows is what the line has room for', async () => {
      await open(`${TANK}&layer=10`)
      const note = space().locator('span', { hasText: /^layers \d+–\d+/ }).first()
      await note.waitFor({ timeout: 10000 })
      const read = await note.evaluate(box => {
        // the note's parts: its own pieces of text, or the note itself while it is one piece
        const parts = [...box.children].filter(part => part.textContent.trim() !== '')
        const outer = box.getBoundingClientRect()
        const measured = (parts.length ? parts : [box]).map(part => {
          const r = part.getBoundingClientRect()
          return { text: part.textContent.trim().slice(0, 28), width: r.width, shows: r.width > 0 && r.top < outer.bottom - 1 && r.left < outer.right - 1,
                   whole: part.scrollWidth <= part.clientWidth + 1 && r.right <= outer.right + 1 && r.bottom <= outer.bottom + 1 }
        })
        return { room: outer.width, gap: parseFloat(getComputedStyle(box).columnGap) || 0, parts: measured, hint: box.title }
      })
      const cut = read.parts.filter(part => part.shows && !part.whole)
      expect(!cut.length, `cut: ${cut.map(part => `"${part.text}…"`).join(', ')} (the line has ${Math.round(read.room)} pixels for the note)`)
      expect(read.parts.length === 2, `the note has ${read.parts.length} parts`)
      const [start, rest] = read.parts
      const fits = { start: start.width <= read.room + 0.5, both: start.width + read.gap + rest.width <= read.room + 0.5 }
      expect(start.shows === fits.start && rest.shows === fits.both,
        `the line has ${Math.round(read.room)} pixels; the start is ${Math.round(start.width)} wide and ${start.shows ? 'shows' : 'is hidden'}, the rest ${Math.round(rest.width)} wide and ${rest.shows ? 'shows' : 'is hidden'}`)
      expect(/^layers 10–16 · /.test(read.hint) && read.hint.length > 40, `the note's hint reads "${read.hint}"`)
      notes.push(`${size.name} | the note above the 3-D picture has ${Math.round(read.room)} pixels: its start (${Math.round(start.width)}) ${start.shows ? 'shows' : 'is hidden'}, the rest (${Math.round(rest.width)}) ${rest.shows ? 'shows' : 'is hidden'}`)
      await space().screenshot({ path: `${SHOTS}/room-3d-note-${size.name}.png` })
    })

    // A lens built on part of its capture (APP-40): looked for in the backend's own lists. The agent
    // run's lens holds one tick of its capture's rows; any other lens with nodes that holds fewer
    // items than its capture has sentences would do
    {
      const [session, lens] = [/session=([^&]+)/.exec(TICKS)[1], /lens=([^&]+)/.exec(TICKS)[1]]
      const json = async path => (await page.request.get(`${API}${path}`)).json()
      const all = ((await json('/api/probes')).find(p => p.session_id === session) || {}).probe_count
      const lenses = await json(`/api/sessions/${session}/lenses`)
      const part = lenses.find(l => l.name === lens && l.n_items < all) || lenses.find(l => !l.legacy && ['umap', 'pca'].includes(l.kind) && l.n_items < all)
      const line = "a lens built on part of its capture: with nothing picked, the list holds the lens's own sentences, with the capture's count beside"
      if (!part) {
        if (!ONLY || ONLY.test(line)) results.push(`${size.name} | ${line} | not run: no lens of ${session} holds fewer items than the capture has sentences`)
      } else {
        await check(size, line, async () => {
          await open(`session=${session}&lens=${part.name}`)
          expect(param('sel') === null && param('keep') === null, 'something is selected or the view is narrowed')
          await tab('Members').click()
          await seen(tables().getByText(/^Sentences/), 'the list of sentences is not shown')
          await seen(tables().getByText(`${part.n_items} of ${all}`, { exact: true }), () => `the list does not count ${part.n_items} of ${all} (${part.name})`)
          await shot(size, 'room-list-part')
        })
      }
    }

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
      // nothing in the bar runs into its neighbour, each picker keeps its least width (120 pixels: in a tight bar
      // the pickers narrow before the item count shortens, and each holds its chosen name whole in its hint), and
      // the room's name is whole
      const parts = await bar.evaluate(e => [...e.children].map(child => {
        const inner = [...child.querySelectorAll('select')].map(s => s.getBoundingClientRect())
        const own = child.getBoundingClientRect()
        return { left: Math.min(own.left, ...inner.map(r => r.left)), right: Math.max(own.right, ...inner.map(r => r.right)),
          select: inner[0] ? inner[0].width : null }
      }).filter(part => part.right > part.left))
      parts.forEach((part, i) => {
        if (i > 0) expect(part.left >= parts[i - 1].right - 0.5, `part ${i + 1} of the top bar runs into part ${i}`)
        if (part.select !== null) expect(part.select >= 119, `a picker is only ${Math.round(part.select)} pixels wide`)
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
      await show({ session: 'session_1434a9be', lens: 'tank-k5-n15', sel: 'L7C2', workspace: 'observatory' })
      await address('sel', 'L7C2')
      expect(path() === '/rooms/observatory', `a show for the observatory opened ${path()}`)
      await page.getByRole('button', { name: 'Fold Clusters' }).waitFor({ timeout: 20000 })
    })

    await check(size, 'the jump box: lens show <name>', async () => {
      const jump = page.getByRole('combobox', { name: 'Jump to a room' })
      await jump.fill('lens show tank-k5-n15-tuned')
      await jump.press('Enter')
      // the box asks for the capture's lenses first, and says so while it waits: on a busy machine that list
      // can take longer than the address is given to change
      await until(async () => (await page.getByRole('status').filter({ hasText: 'Looking…' }).count()) === 0,
        'the jump box is still looking for the lens', 20000)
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

    // The attention row (APP-37): each of the room's charts as the page drew it, read from the charts
    // themselves: where each layer's column falls, which bars are lit, and how many items a layer holds
    const chartsNow = () => page.evaluate(async () => {
      const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
      const echarts = await import(/* @vite-ignore */ url)
      return [...document.querySelectorAll('[data-panel][id="charts"] div')].map(div => echarts.getInstanceByDom(div)).filter(Boolean).map(chart => {
        const data = chart.getOption().series?.[0]?.data ?? []
        const columns = {}
        chart.getModel().getSeriesByIndex(0).getGraph().eachNode(node => {
          const layer = /^L(\d+)/.exec(node.id)?.[1] ?? 'output'
          if (!(layer in columns)) columns[layer] = Math.round(10 * node.getLayout().x) / 10
        })
        const frame = chart.getDom().getBoundingClientRect()
        return {
          left: Math.round(frame.left), top: Math.round(frame.top), height: Math.round(frame.height), columns,
          lit: data.filter(node => node.itemStyle?.opacity === 1).map(node => node.name).sort(),
          first: data.filter(node => /^L0\D/.test(node.name)).reduce((sum, node) => sum + node.value, 0),
        }
      })
    })
    const rowLine = () => page.locator('[data-attention-line]')
    const api = async path => (await page.request.get(`http://localhost:8000/api/sessions/session_673360a5/lenses/${path}`)).json()

    await check(size, 'the attention row: one line under the expert chart when the room opens, naming the lens on attention\'s write', async () => {
      await open(FRAMING)
      await seen(rowLine().getByText(FRAMING_ROW), 'the row does not name its lens')
      expect(param('attn') === null, 'the row is open in the address')
      const charts = await chartsNow()
      expect(charts.length === 2, `${charts.length} charts are drawn with the row folded`)
      const line = await rowLine().boundingBox()
      const d3 = await space().boundingBox()
      expect(line.height === 24, `the row's line is ${line.height} pixels`)
      expect(line.y >= charts[1].top + charts[1].height - 1 && line.y + line.height <= d3.y + 1,
        `the line is at ${line.y}, the expert chart ends at ${charts[1].top + charts[1].height}, the 3-D view starts at ${d3.y}`)
      const scroller = await page.evaluate(() => { const box = document.querySelector('[data-attention-line]').parentElement.parentElement; return [box.clientHeight, box.scrollHeight] })
      expect(scroller[1] <= scroller[0], `the chart panel scrolls with the row folded (${scroller[1]} in ${scroller[0]})`)
      await shot(size, 'attention-folded')
    })

    await check(size, 'the attention row opened: a third chart on the other charts\' columns; folded again, the room is as it was', async () => {
      await open(FRAMING)
      const before = await chartsNow()
      await page.getByRole('button', { name: 'Open Attention' }).click()
      await address('attn', FRAMING_ROW)
      await drawn(3)
      let charts
      await until(async () => (charts = await chartsNow()).length === 3 && Object.keys(charts[2].columns).length > 20, 'the row\'s chart is not drawn')
      const [cluster, expert, row] = charts
      expect(row.left === cluster.left && row.left === expert.left, `the charts start at ${cluster.left}, ${expert.left} and ${row.left}`)
      const off = Object.keys(cluster.columns).filter(layer => Math.abs(cluster.columns[layer] - row.columns[layer]) > 0.5
        || Math.abs(expert.columns[layer] - row.columns[layer]) > 0.5)
      expect(Object.keys(row.columns).length === Object.keys(cluster.columns).length && off.length === 0,
        `the row's columns are off the others' at ${off.join(', ') || 'none'}; it has ${Object.keys(row.columns).length} of ${Object.keys(cluster.columns).length}`)
      expect(row.top > expert.top + expert.height && Math.min(cluster.height, expert.height, row.height) >= 120,
        `heights ${cluster.height}, ${expert.height}, ${row.height}`)
      // in a short window the three charts are taller than their panel: the opened row is brought into view
      const panel = await page.locator('[data-panel][id="charts"]').boundingBox()
      expect(row.top + row.height <= panel.y + panel.height + 1, `the opened row ends at ${row.top + row.height}, under its panel's foot at ${panel.y + panel.height}`)
      await page.waitForTimeout(600)
      await shot(size, 'attention-open')
      // its export names both lenses: the one in view, and the one drawn
      const saved = page.waitForEvent('download', { timeout: 8000 })
      await rowLine().getByRole('button', { name: 'Export ▾' }).click()
      await page.getByRole('button', { name: 'JSON data' }).click()
      const download = await saved
      const chunks = []
      for await (const chunk of await download.createReadStream()) chunks.push(chunk)
      const recipe = JSON.parse(Buffer.concat(chunks).toString('utf8')).recipe
      expect(download.suggestedFilename().includes(`framing-k4-auto-levels_attention_${FRAMING_ROW}`), `the row's export is named ${download.suggestedFilename()}`)
      expect(recipe.lens && recipe.attention_lens && JSON.stringify(recipe.lens) !== JSON.stringify(recipe.attention_lens),
        `the row's export does not name both lenses: ${Object.keys(recipe).join(', ')}`)
      await page.getByRole('button', { name: 'Fold Attention' }).click()
      await address('attn', null)
      let after
      await until(async () => JSON.stringify(after = await chartsNow()) === JSON.stringify(before),
        () => `folded again, the charts are ${JSON.stringify((after || []).map(c => [c.top, c.height]))}, they were ${JSON.stringify(before.map(c => [c.top, c.height]))}`)
    })

    await check(size, 'a node of the attention row: its members are what it lights in the other two charts, are listed, and are carded from the row\'s lens', async () => {
      // what the lenses themselves say: the row's node 2 at layer 3, and where its members sit in the lens in view
      const [own, rowFlows, experts] = [await api('framing-k4-auto-levels/flows'), await api(`${FRAMING_ROW}/flows`),
        await api('framing-k4-auto-levels/expert-flows?rank=1')]
      const members = Object.keys(rowFlows.assignments).filter(item => rowFlows.assignments[item]['3'] === 2)
      expect(members.length > 0, 'the row\'s lens has no node 2 at layer 3')
      const taken = (assignments, letter) => [...new Set(members.flatMap(item => [
        ...own.layers.map(layer => `L${layer}${letter}${assignments[item][String(layer)]}`),
        ...(own.output_of?.[item] !== undefined ? [`Generated:${own.output_of[item]}`] : [])]))].sort()
      await open(`${FRAMING}&attn=${FRAMING_ROW}&sel=L3A2&zoom=24`, 3)
      let charts
      await until(async () => (charts = await chartsNow()).length === 3 && charts[2].lit.length > 0, 'the row\'s node lights nothing')
      const [cluster, expert, row] = charts
      expect(JSON.stringify(cluster.lit) === JSON.stringify(taken(own.assignments, 'C')),
        `the cluster chart lights ${cluster.lit.length} bars; the node's ${members.length} members take ${taken(own.assignments, 'C').length}`)
      expect(JSON.stringify(expert.lit) === JSON.stringify(taken(experts.assignments, 'E')),
        `the expert chart lights ${expert.lit.length} bars; the members take ${taken(experts.assignments, 'E').length}`)
      expect(JSON.stringify(row.lit) === JSON.stringify(taken(rowFlows.assignments, 'A')),
        `the row lights ${row.lit.length} bars; the members take ${taken(rowFlows.assignments, 'A').length}`)
      await seen(tables().getByText(new RegExp(`of ${members.length}$`)), `the list does not hold the node's ${members.length} members`)
      await seen(side().getByText(`Report on L3A2`), 'no report on the row\'s node')
      await seen(side().locator('[data-attention-card]').getByText(FRAMING_ROW), 'the card does not say which lens the node is read in')
      await page.waitForTimeout(600) // the charts' drawing ends
      await shot(size, 'attention-node')
      await side().getByRole('button', { name: 'Open that lens' }).click()
      await address('lens', FRAMING_ROW)
      await address('sel', 'L3C2')
      await address('attn', null)
    })

    await check(size, 'a route of the attention row lights the items along it; folding the row ends a selection in it', async () => {
      const rowFlows = await api(`${FRAMING_ROW}/flows`)
      const link = rowFlows.links.filter(l => l.source.startsWith('L3C')).sort((a, b) => b.count - a.count)[0]
      const sel = `${link.source.replace('C', 'A')}>${link.target.replace('C', 'A')}`
      await open(`${FRAMING}&attn=${FRAMING_ROW}&sel=${encodeURIComponent(sel)}`, 3)
      await seen(tables().getByText(new RegExp(`of ${link.count}$|^${link.count}$`)), `the list does not hold the route's ${link.count} items`)
      let charts
      await until(async () => (charts = await chartsNow()).length === 3 && charts[0].lit.length > 0 && charts[1].lit.length > 0, 'the route lights nothing in the other charts')
      await page.getByRole('button', { name: 'Fold Attention' }).click()
      await address('attn', null)
      await address('sel', null)
    })

    await check(size, 'the attention row narrows with the view, and a show with attn opens it', async () => {
      await open(`${FRAMING}&attn=${FRAMING_ROW}&keep=${encodeURIComponent('label:roleplay')}`, 3)
      let charts
      await until(async () => (charts = await chartsNow()).length === 3 && charts[2].first > 0, 'the narrowed row is not drawn')
      expect(charts[2].first === charts[0].first && charts[0].first < 400, `the row holds ${charts[2].first} items at its first layer, the cluster chart ${charts[0].first}`)
      await shot(size, 'attention-narrowed')
      await open(FRAMING)
      await show({ session: 'session_673360a5', lens: 'framing-k4-auto-levels', attn: FRAMING_ROW })
      await address('attn', FRAMING_ROW)
      await drawn(3)
    })

    await check(size, 'a lens with no lens on attention\'s write offers to build one; a lens on attention\'s write has no row, and it and its node details say so', async () => {
      await open(TICKS)
      await seen(rowLine().getByText("no lens on attention's write holds these items"), 'the row does not say that no lens pairs')
      const offer = rowLine().getByRole('button', { name: 'Build one' })
      expect(await offer.isEnabled(), 'the build offer is off')
      expect(/friend-foe-t1-attention/.test(await offer.getAttribute('title')), 'the offer does not name the lens it would build')
      expect(await rowLine().getByRole('button', { name: 'Open Attention' }).isDisabled(), 'a row with no lens can be opened')
      await shot(size, 'attention-no-pair')
      await open(`session=session_673360a5&lens=${FRAMING_ROW}`)
      await seen(page.getByText("of what attention writes: this lens is built on attention's write"), 'the cluster chart does not say what the lens is built on')
      expect((await rowLine().count()) === 0, 'a lens on attention\'s write has a row')
      await shot(size, 'attention-own-lens')
      // its node details say what they were read from, so a write is not taken for the token's state
      await open(`session=session_673360a5&lens=${FRAMING_ROW}&layer=3&sel=L3C2`)
      await seen(side().locator('[data-read-from]').getByText(/^Read from what attention writes at each layer, not from the token's state/),
        "a node's details on a lens on attention's write do not say what they were read from")
      await side().locator('[data-read-from]').scrollIntoViewIfNeeded()
      await shot(size, 'attention-own-lens-node')
      await open(`${TANK}&layer=3&sel=L3C2`) // a lens on the state, with details worked out before the record named its source
      await seen(side().getByText('Logit lens'), "a node of the tank lens has no details")
      expect((await side().locator('[data-read-from]').count()) === 0, 'node details of a lens on the state say they were read from a write')
    })

    await check(size, "with the attention row open, the table under the fingerprints crosses any two of the three views", async () => {
      const [own, rowFlows] = [await api('framing-k4-auto-levels/flows'), await api(`${FRAMING_ROW}/flows`)]
      await open(`${FRAMING}&attn=${FRAMING_ROW}&tab=experts&layer=3`, 3)
      const region = name => tables().getByRole('region', { name })
      const rowsOf = name => region(name).locator('tbody tr').evaluateAll(list => list.map(row => [...row.children].map(cell => cell.textContent.trim())))
      await seen(region('Clusters against experts').getByText('every item', { exact: true }), 'the table does not open on clusters against experts')
      const layer = (await region('Clusters against experts').locator('[aria-live]').innerText()).slice(1) // the first layer in view
      // attention's nodes against experts: a row per node of the row's lens at the layer, with its items
      await tables().getByRole('button', { name: "Attention's nodes against experts" }).click()
      await seen(region("Attention's nodes against experts").getByText('every item', { exact: true }), "attention's nodes are not crossed with the experts")
      const sizes = {}
      for (const item of Object.keys(rowFlows.assignments)) sizes[`A${rowFlows.assignments[item][layer]}`] = (sizes[`A${rowFlows.assignments[item][layer]}`] || 0) + 1
      let table = await rowsOf("Attention's nodes against experts")
      expect(table.length - 1 === Object.keys(sizes).length && table.slice(1).every(row => Number(row[row.length - 1]) === sizes[/^A\d+/.exec(row[0])[0]]),
        `at L${layer} the rows are ${table.slice(1).map(row => `${row[0]}: ${row[row.length - 1]}`).join(', ')}; the row's lens has ${JSON.stringify(sizes)}`)
      // clusters against attention's nodes: a cell is the share of the cluster's items in that node, by the two lenses' own records
      await tables().getByRole('button', { name: "Clusters against attention's nodes" }).click()
      const third = region("Clusters against attention's nodes")
      await seen(third.getByText('every item', { exact: true }), "clusters are not crossed with attention's nodes")
      table = await rowsOf("Clusters against attention's nodes")
      const heads = await third.locator('thead th').allInnerTexts()
      const cluster = Number(/^C(\d+)/.exec(table[1][0])[1])
      const node = Number(/^A(\d+)/.exec(heads[1])[1])
      const inCluster = Object.keys(own.assignments).filter(item => own.assignments[item][layer] === cluster)
      const share = Math.round(100 * inCluster.filter(item => rowFlows.assignments[item][layer] === node).length / inCluster.length)
      expect(table[1][1] === `${share}%` && Number(table[1][table[1].length - 1]) === inCluster.length,
        `C${cluster} against ${heads[1]} at L${layer} reads ${table[1][1]} of ${table[1][table[1].length - 1]}; the records give ${share}% of ${inCluster.length}`)
      expect(!(await third.innerText()).includes('rank'), 'a table without the experts names a rank')
      await shot(size, 'attention-table')
      // a column's name selects that node of the row; folded, the table is clusters against experts and offers no other
      await third.getByRole('button', { name: heads[1], exact: true }).click()
      await address('sel', `L${layer}${heads[1]}`)
      await page.getByRole('button', { name: 'Fold Attention' }).click()
      await address('attn', null)
      await seen(region('Clusters against experts').getByText('every item', { exact: true }), 'folded, the table is not clusters against experts')
      expect((await tables().getByRole('group', { name: 'The two views crossed' }).count()) === 0, 'with the row folded the table still offers the other pairs')
    })

    // The window of layers (APP-18): the charts stand at the layer the address names, and only the reader's
    // own scrolling changes that layer. On a slow page the room's jump down to the attention row used to cut
    // its glide short, and the room then wrote the place the charts had stopped at into the address (mended
    // 2026-12-28; docs/scratchpad/observatory_window_trace.txt). The page's processor is slowed here through
    // the browser's own tools, so the check does not wait for a busy machine
    await check(size, 'opened at a layer with the attention row open, the charts come to rest on that layer and the address keeps it; the same on a page slowed four times', async () => {
      await open(`${FRAMING}&attn=${FRAMING_ROW}&tab=experts&layer=3`, 3)
      await restsAt(3)
      expect(param('layer') === '3', `the address's layer became ${param('layer') ?? 0}`)
      const slow = await page.context().newCDPSession(page)
      try {
        await slow.send('Emulation.setCPUThrottlingRate', { rate: 4 })
        for (let round = 1; round <= 4; round++) {
          await page.goto(`${APP}/rooms/observatory?${FRAMING}&attn=${FRAMING_ROW}&tab=experts&layer=3`)
          await drawn(3, 80000) // a slowed page's first draw gets four times what `open` gives it
          await restsAt(3, 32000)
          expect(param('layer') === '3', `slowed, round ${round}: the address's layer became ${param('layer') ?? 0}`)
        }
      } finally {
        await slow.send('Emulation.setCPUThrottlingRate', { rate: 1 })
        await slow.detach()
      }
    })

    await check(size, "the reader's own scrolling of the charts sets the address's layer and is left where it rests; both charts folded and one opened again, the charts are back on that layer", async () => {
      await open(`${FRAMING}&tab=experts&layer=3`)
      await restsAt(3)
      const box = await chartsArea().boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.wheel(700, 0) // sideways, a few columns
      await until(() => param('layer') !== '3', "the reader's scrolling did not reach the address")
      const layer = Number(param('layer'))
      expect(layer > 3, `scrolled to the right, the address says layer ${layer}`)
      await restsAt(layer) // left where the reader's scrolling rested: the room does not move the charts after it
      // folded, the charts' area has nothing to scroll and stands at its start; a chart opened again is on the address's layer
      await page.getByRole('button', { name: 'Fold Clusters' }).click()
      await page.getByRole('button', { name: 'Fold Experts' }).click()
      await until(() => chartsArea().evaluate(scroller => scroller.scrollLeft === 0), "with both charts folded their area still stands scrolled")
      await page.getByRole('button', { name: 'Open Experts' }).click()
      await restsAt(layer)
      expect(param('layer') === String(layer), `after folding and opening, the address's layer became ${param('layer') ?? 0}`)
    })

    // Brought by attention (LENS-56): counted here from the lens's own record, by the rule the card states
    await check(size, "an expert's card and its bar's hover say how many of its items their own attention brought there", async () => {
      const record = await (await page.request.get('http://localhost:8000/api/sessions/session_1434a9be/lenses/tank-k5-n15/brought')).json()
      const at = record.layers.indexOf(2) * 4
      const four = (rows, item) => rows[item].slice(at, at + 4)
      const apart = new Map(record.apart.filter(entry => entry.layer === 2).map(entry => [entry.item, entry.worked_out]))
      const counted = rank => { // expert 5 at layer 2, at a rank
        const members = record.probe_ids.map((_, item) => item).filter(item => four(record.experts, item)[rank - 1] === 5)
        const brought = members.filter(item => !(apart.has(item) && apart.get(item)[rank - 1] !== 5) && four(record.without, item)[rank - 1] !== 5)
        return { members: members.length, brought: brought.length, still: brought.filter(item => four(record.without, item).includes(5)).length }
      }
      const first = counted(1)
      expect(first.members === 54 && first.brought === 48, `the record gives ${first.brought} of ${first.members} for L2E5; the routing study found 48 of 54`)
      const block = side().locator('[data-brought]')
      for (const rank of [1, 2]) {
        const want = counted(rank)
        await open(`${TANK}&sel=L2E5&rank=${rank}`)
        await seen(block.locator('[data-brought-count]').getByText(`${want.brought} of ${want.members}`, { exact: true }),
          `at rank ${rank} the card does not say ${want.brought} of ${want.members}`)
        await seen(block.locator('[data-brought-still]').getByText(new RegExp(`^${want.still} of those ${want.brought} would still have E5 among their four`)),
          `at rank ${rank} the card does not say that ${want.still} keep E5 among their four`)
        if (rank > 1) continue
        expect(/vehicle 33/.test(await block.locator('[data-brought-values]').innerText()), 'the brought items are not listed by the colour axis')
        await seen(block.locator('[data-brought-layer]').getByText(/^Across L2, \d+% of the items are brought to their 1st expert \(\d+ of 499\)\.$/), "the card does not give the layer's share")
        await block.scrollIntoViewIfNeeded()
        await shot(size, 'brought-card')
        // the bar's hover says it in one line, under what the bar holds
        const bar = await page.evaluate(async () => {
          const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
          const echarts = await import(/* @vite-ignore */ url)
          const chart = [...document.querySelectorAll('[data-panel][id="charts"] div')].map(div => echarts.getInstanceByDom(div)).filter(Boolean)[1]
          const frame = chart.getDom().getBoundingClientRect()
          const series = chart.getModel().getSeriesByIndex(0)
          const inside = series.layoutInfo // where the series is drawn inside its chart
          let found = null
          series.getGraph().eachNode(node => {
            if (node.id !== 'L2E5') return
            const at = node.getLayout()
            found = { x: frame.left + inside.x + at.x + at.dx / 2, y: frame.top + inside.y + at.y + at.dy / 2 }
          })
          return found
        })
        expect(bar, 'L2E5 has no bar in the expert chart')
        const tip = await chartTipAt(bar.x, bar.y)
        expect(tip && tip.lines.some(line => line.startsWith('L2E5 · 54 items')), `the hover over L2E5's bar says: ${tip ? tip.lines.join(' / ') : 'nothing'}`)
        expect(tip.lines.some(line => new RegExp(`^brought here by their own attention: ${want.brought} of ${want.members} \\(\\d+%; the layer: \\d+%\\)$`).test(line)),
          `the hover does not say how many were brought: ${tip.lines.join(' / ')}`)
        await shot(size, 'brought-hover')
        await page.mouse.move(4, 4)
      }
      // narrowed, it counts the items shown; a legacy schema has no such count
      await open(`${TANK}&sel=L2E5&keep=${encodeURIComponent('label:vehicle')}`)
      await seen(block.getByText("Counted for the items shown; the mean is the whole lens's."), 'the narrowed card does not say what it counts')
      const shown = (await block.locator('[data-brought-count]').innerText()).split(' of ').map(Number)
      expect(shown[0] === 33 && shown[1] < first.members, `narrowed to vehicle the card says ${shown.join(' of ')}`)
      await seen(tables().getByText(new RegExp(`(^|of )${shown[1]}$`)), `the list does not hold the card's ${shown[1]} items`)
      await open(`${LEGACY}&sel=L2E5`)
      expect((await block.count()) === 0, 'a legacy schema has a count of what attention brought')
    })

    // A lens of designed values (LENS-62, LENS-63): its nodes are its values, each item answered by the
    // fit that did not see it. It opens where a lens with nodes opens, worded for what it is, and is
    // asked for nothing it cannot answer (no reports, no marks against raw space)
    const refusedSince = from => [...new Set(failed.slice(from))]
      .filter(request => [VALUES.whole, VALUES.few, VALUES.logistic].some(name => request.includes(`/${name}/`)))
    const fittedOn = async name => (await (await page.request.get(`${API}/api/sessions/${TANK_SESSION}/lenses`)).json())
      .find(lens => lens.name === name && !lens.legacy)
    const flowsOf = async name => (await page.request.get(`${API}/api/sessions/${TANK_SESSION}/lenses/${name}/flows`)).json()

    await check(size, `a lens of designed values opens as a lens with nodes does: in its own group in the picker, its charts drawn, a note saying what a node is, the 3-D view's own note, no report offered and nothing refused`, async () => {
      const listed = await fittedOn(VALUES.whole)
      expect(listed && listed.answers.values, `${VALUES.whole} is not in the lake: the \`/cluster\` skill's OP-L13 builds it`)
      const from = failed.length
      await open(valuesLens(VALUES.whole))
      const lens = page.getByRole('combobox', { name: 'Lens' })
      await until(async () => (await lens.inputValue()) === `lens:${VALUES.whole}`, 'the lens picker does not show the lens')
      const grouped = await lens.locator('optgroup[label="Lenses of designed values"] option').allTextContents()
      expect([VALUES.whole, VALUES.few, VALUES.logistic].every(name => grouped.includes(name)), `the picker's group of designed values holds ${grouped.join(', ')}`)
      const plain = await lens.locator('optgroup[label="Lenses"] option').allTextContents()
      expect(!plain.includes(VALUES.whole) && plain.includes('tank-k5-n15'), 'the lens is listed among the lenses that found their own groups')
      const { axis, values } = listed.answers.values
      await seen(page.getByRole('note').filter({ hasText: `each node is one value of ${axis}: the items answered with it, held out` }),
        'nothing beside the cluster chart says what a node is')
      await seen(side().getByText(`${values.length} nodes/layer, one for each value of ${axis}`), 'the details do not say what the lens is')
      await seen(side().locator('[data-no-reports]', { hasText: /^No reports on this lens: .* fitted on\s+them\./ }), 'nothing says why the lens has no report')
      expect((await page.getByRole('button', { name: /Write report|Write again/ }).count()) === 0, 'a report is offered on a lens that has none')
      await seen(space().getByText("Each point is an item's positions on the values' directions, seen along their three main directions. Gaps between layers are not measures."),
        "the 3-D view does not say what its points are")
      expect((await space().getByText(/UMAP keeps|neighbourhoods/).count()) === 0, "the 3-D view says UMAP's sentence of a lens with no UMAP")
      // the output tab's link to the lens's report, and the two networks' links, are for lenses that have reports
      await tab('Output').click()
      await seen(tables().getByText(/generated output/), 'the output table is not shown')
      expect((await tables().getByText(/Report on this lens/).count()) === 0, 'the output tab links to a report the lens does not have')
      await tab('Pipes and hubs').click()
      await seen(tables().getByText(/^Cluster pipelines/), "the network of latent space is not listed for the lens", 1, 15000)
      expect((await page.getByText(/Report on the (network of latent space|expert network)/).count()) === 0, 'a network report is offered or linked')
      await tab('Members').click()
      await page.waitForTimeout(3000) // anything the room asks for late
      const refused = refusedSince(from)
      expect(refused.length === 0, `the backend refused ${refused.join(', ')}`)
      await shot(size, 'values-lens')
      // the same room on a lens that found its own groups, for the two pictures side by side
      await open(TANK)
      await seen(side().getByText('Report on this lens'), 'a lens with nodes lost its report')
      await page.waitForTimeout(1500)
      await shot(size, 'values-beside-nodes')
    })

    await check(size, 'a node of such a lens says which value it stands for, on its card and on its hover; its members are listed and its details offered, with no report; a route says the answers at its two ends', async () => {
      const [listed, flows] = [await fittedOn(VALUES.whole), await flowsOf(VALUES.whole)]
      const values = listed.answers.values.values
      const node = flows.nodes.find(n => n.id === 'L12C2')
      const from = failed.length
      await open(`${valuesLens(VALUES.whole)}&layer=10&sel=L12C2`)
      await seen(side().getByText(`The items this lens answers ${values[2]} at layer 12.`, { exact: false }), "the node's card does not say which value it stands for")
      await seen(side().getByText('the fit that did not see it', { exact: false }), "the card does not say the node's items are held out")
      await seen(side().getByText('Node details'), "the node's details are not offered")
      expect((await side().getByText(/^Report on|part ways/).count()) === 0, 'a report is offered on the node')
      await seen(tables().getByText(`Members of L12C2`), "the node's members are not listed")
      await until(async () => new RegExp(`of ${node.count}\\b`).test(await tables().innerText()), () => `the list does not hold the node's ${node.count} items`)
      await shot(size, 'values-node')
      // a mark in the 3-D view: its hover names the node by its value first, then says what it holds
      await still(space())
      await page.waitForTimeout(1500)
      const box = await space().locator('canvas').last().boundingBox()
      let mark = null
      for (let y = box.y + 8; y < box.y + box.height - 4 && !mark; y += 12) {
        for (let x = box.x + 8; x < box.x + box.width - 4 && !mark; x += 12) {
          const tip = await tipAt(x, y)
          if (tip && /Click to select the node/.test(tip)) mark = { x, y, tip }
        }
      }
      expect(mark, "no node's mark was met in the 3-D view")
      const id = markId(mark.tip)
      const value = values[Number(/C(\d+)$/.exec(id)[1])]
      const lines = mark.tip.split('\n').map(line => line.trim()).filter(Boolean)
      expect(lines[0] === `items answered ${value}, held out`, `${id}'s hover begins "${lines[0]}", not with its value (${value})`)
      expect(lines.some(line => new RegExp(`^${id} · \\d+ items? \\(\\d+% of the lens\\)`).test(line)), `${id}'s hover does not say its size`)
      expect(lines.some(line => line.startsWith('label: ')), `${id}'s hover does not say what it holds`)
      await settleOn(id, mark.x, mark.y, 12, { x: box.x + 4, y: box.y + 4 })
      await shot(size, 'values-node-hover')
      await page.mouse.move(box.x + 4, box.y + 4)
      // a route between two nodes
      const link = flows.links.filter(l => l.source === 'L12C2').sort((a, b) => b.count - a.count)[0]
      const to = values[Number(/C(\d+)$/.exec(link.target)[1])]
      await open(`${valuesLens(VALUES.whole)}&layer=10&sel=L12C2>${link.target}`)
      await seen(side().getByText(`The items this lens answers ${values[2]} at layer 12 and ${to} at layer 13.`), "the route's card does not say the answers at its two ends")
      await seen(tables().getByText(`Members of L12C2 → ${link.target}`), "the route's members are not listed")
      const refused = refusedSince(from)
      expect(refused.length === 0, `the backend refused ${refused.join(', ')}`)
    })

    await check(size, 'such a lens narrows to one value as any lens does: the charts, the 3-D view and the lists hold its items alone', async () => {
      const flows = await flowsOf(VALUES.whole)
      const held = Object.values(flows.assignments).length
      const from = failed.length
      const counted = page.waitForResponse(r => new RegExp(`/${VALUES.whole}/flows\\?`).test(r.url()) && /[?&]keep=/.test(r.url()), { timeout: 20000 })
      await open(`${valuesLens(VALUES.whole)}&layer=10&keep=label:scuba`)
      const kept = await (await counted).json()
      const control = page.getByRole('button', { name: 'Items: the items the view holds' })
      const said = /Items: (\d+) of (\d+) · label: scuba/.exec(await control.textContent())
      expect(said && Number(said[2]) === held, `the control says "${await control.textContent()}" of a lens of ${held} items`)
      expect(Object.keys(kept.assignments).length === Number(said[1]), `the narrowed flows hold ${Object.keys(kept.assignments).length} items, the control says ${said[1]}`)
      // every kept item is a scuba item, wherever the lens put it
      const atLayer = kept.nodes.filter(n => n.layer === 12)
      expect(atLayer.every(n => Object.keys(n.counts.label).filter(v => n.counts.label[v] > 0).every(v => v === 'scuba')), 'a node of the narrowed chart holds another value')
      expect(atLayer.reduce((sum, n) => sum + n.count, 0) === Number(said[1]), "the narrowed layer's nodes do not add up to the kept items")
      await shot(size, 'values-narrowed')
      const refused = refusedSince(from)
      expect(refused.length === 0, `the backend refused ${refused.join(', ')}`)
    })

    await check(size, "the attention row under such a lens: the lens on attention's write that holds its items opens as a third chart; a lens of three values is drawn in its own space as it is; the lens made by logistic regression opens the same way", async () => {
      const from = failed.length
      await open(valuesLens(VALUES.whole))
      await seen(rowLine().locator('[data-attention-lens]', { hasText: VALUES.row }), "the row does not name the lens on attention's write that holds these items")
      await rowLine().getByRole('button', { name: 'Open Attention' }).click()
      await address('attn', VALUES.row)
      await drawn(3, 30000)
      await page.waitForTimeout(1200)
      await shot(size, 'values-attention-row')
      await rowLine().getByRole('button', { name: 'Fold Attention' }).click()
      await until(() => param('attn') === null, 'the row did not fold')
      // three values are drawn as they are: the note does not speak of three main directions (the no-pair
      // case, on a lens of some of an axis's values, is in the workshop's walk, which builds such a lens)
      const few = await fittedOn(VALUES.few)
      expect(few && few.answers.values.values.length <= 3, `${VALUES.few} is not a lens of three values or fewer`)
      await open(`${valuesLens(VALUES.few)}&color=${few.answers.values.axis}`) // coloured on its own axis, so a node's purity shows
      await seen(space().getByText("Each point is an item's positions on the values' directions. Gaps between layers are not measures."),
        'the 3-D view of a lens of three values does not say what its points are')
      await seen(space().getByText(/the lens's own space as it is \(three dimensions or fewer\)/), "the 3-D view's line speaks of three main directions of a lens of three values")
      await seen(side().getByText(`${few.answers.values.values.length} nodes/layer, one for each value of ${few.answers.values.axis}`), 'the details do not say what the lens is')
      await seen(page.getByRole('note').filter({ hasText: `each node is one value of ${few.answers.values.axis}: the items answered with it, held out` }),
        'nothing beside the cluster chart says what a node is')
      await page.waitForTimeout(2500)
      await shot(size, 'values-three')
      // the lens made by logistic regression: the same room, the same words, nothing refused
      const logistic = await fittedOn(VALUES.logistic)
      expect(logistic && logistic.answers.values.method === 'logistic', `${VALUES.logistic} is not a lens made by logistic regression`)
      await open(valuesLens(VALUES.logistic))
      await seen(side().getByText(`${logistic.answers.values.values.length} nodes/layer, one for each value of ${logistic.answers.values.axis}`), 'the details do not say what the lens is')
      await seen(side().locator('[data-no-reports]', { hasText: /^No reports on this lens: .* fitted on\s+them\./ }), 'nothing says why the lens has no report')
      await seen(space().getByText("Each point is an item's positions on the values' directions, seen along their three main directions. Gaps between layers are not measures."),
        "the 3-D view does not say what its points are")
      await page.waitForTimeout(2500)
      await shot(size, 'values-logistic')
      const refused = refusedSince(from)
      expect(refused.length === 0, `the backend refused ${refused.join(', ')}`)
    })

    // ---- The checklist's own lines that no earlier line asserted (the walk of the whole app, step 12) ----
    // What each must show is read from the backend's own replies
    const flat = text => String(text).replace(/\s+/g, ' ').trim()
    const reply = async route => (await page.request.get(`${API}${route}`)).json()
    const savedFrom = async (menu, kind) => {
      const coming = page.waitForEvent('download', { timeout: 15000 })
      await menu.click()
      await page.getByRole('button', { name: kind }).click()
      const download = await coming
      const chunks = []
      for await (const chunk of await download.createReadStream()) chunks.push(chunk)
      return { name: download.suggestedFilename(), bytes: Buffer.concat(chunks) }
    }

    await check(size, "the expert chart draws each layer's experts top to bottom in the order the backend gives", async () => {
      await open(TANK)
      const flows = await reply(`/api/sessions/${TANK_SESSION}/lenses/tank-k5-n15/expert-flows?rank=1`)
      const drawnOrder = await page.evaluate(async () => {
        const url = performance.getEntriesByType('resource').map(entry => entry.name).find(name => /deps\/echarts\.js/.test(name))
        const echarts = await import(/* @vite-ignore */ url)
        const chart = [...document.querySelectorAll('[data-panel][id="charts"] div')].map(div => echarts.getInstanceByDom(div)).filter(Boolean)[1]
        const byLayer = {}
        chart.getModel().getSeriesByIndex(0).getGraph().eachNode(node => {
          const found = /^L(\d+)E(\d+)/.exec(node.id)
          if (found) (byLayer[found[1]] ??= []).push({ expert: Number(found[2]), y: node.getLayout().y })
        })
        return Object.fromEntries(Object.entries(byLayer).map(([layer, nodes]) => [layer, nodes.sort((a, b) => a.y - b.y).map(node => node.expert)]))
      })
      expect(Object.keys(drawnOrder).length === flows.layers.length, `the chart holds ${Object.keys(drawnOrder).length} layers of experts; the lens has ${flows.layers.length}`)
      flows.layers.forEach((layer, at) => {
        const found = drawnOrder[layer] ?? []
        const wanted = flows.order[at].filter(expert => found.includes(expert))
        expect(found.length > 1 && JSON.stringify(found) === JSON.stringify(wanted), `at L${layer} the chart's experts run ${found.join(' ')}; the backend's order makes ${wanted.join(' ')}`)
      })
    })

    await check(size, "an item's card on an agent's run lists its run's ticks as the capture holds them, and a press on one goes to that tick", async () => {
      const capture = await reply('/api/probes/session_b629b6c5')
      const held = (await reply('/api/sessions/session_b629b6c5/lenses/friend-foe-t1/flows')).assignments // the lens's own items
      const item = capture.sentences.find(s => s.probe_id in held && capture.sentences.some(other => other.run === s.run && other.step !== s.step))
      expect(item, 'the lens holds no item whose run has another tick')
      const steps = [...new Set(capture.sentences.filter(s => s.run === item.run && s.step !== null && s.step !== undefined).map(s => s.step))].sort((a, b) => a - b)
      await open(`${TICKS}&sel=probe:${item.probe_id}`)
      const line = side().locator('p', { hasText: "Its run's ticks" })
      await seen(line, "the item's card does not list its run's ticks")
      const shown = (await line.getByRole('button').allTextContents()).map(Number)
      expect(JSON.stringify(shown) === JSON.stringify(steps), `the card lists the ticks ${shown.join(', ')}; the capture holds ${steps.join(', ')} for its run`)
      const other = steps.find(step => step !== item.step)
      await line.getByRole('button', { name: String(other), exact: true }).click()
      await address('step', String(other))
    })

    await check(size, 'a legacy schema with written texts: a node shows its written description, every report /analyze wrote is offered, and the one shown is its own', async () => {
      const where = { session: 'session_a644abd9', schema: 'tank_polysemy_v3_carrier_k6_n15' } // the one legacy schema in the lake that holds written texts
      const held = await reply(`/api/probes/sessions/${where.session}/clusterings/${where.schema}`)
      const keys = Object.keys(held.reports ?? {})
      const key = Object.keys(held.element_descriptions ?? {}).find(k => /^cluster-\d+-L\d+$/.test(k))
      expect(keys.length && key, 'the schema holds no written report or description')
      const [, index, layer] = /^cluster-(\d+)-L(\d+)$/.exec(key)
      await open(`session=${where.session}&lens=${where.schema}&legacy=1&sel=L${layer}C${index}`)
      const words = flat(held.element_descriptions[key]).slice(0, 60)
      await seen(side().getByText(words, { exact: false }), `the node's written description is not shown ("${words}…")`)
      await seen(side().getByText('Report (written by /analyze)'), 'the written reports are not offered')
      const picker = side().locator('select').filter({ has: page.locator('option', { hasText: /^Layers \d+/ }) })
      expect((await picker.locator('option').count()) === keys.length, `${await picker.locator('option').count()} reports are offered; the schema holds ${keys.length}`)
      const heading = flat((held.reports[await picker.inputValue()].split('\n').find(l => /^#+\s/.test(l)) || '').replace(/^#+\s*/, ''))
      expect(heading && flat(await side().innerText()).includes(heading), `the report shown does not carry its heading "${heading}"`)
      expect((await side().getByText(/^Report on /).count()) === 0, 'a legacy schema offers LLM reports')
      await shot(size, 'room-legacy-written')
    })

    await check(size, "Members: each sentence's target word stands out", async () => {
      const capture = await reply(`/api/probes/${TANK_SESSION}`)
      const words = [...new Set(capture.sentences.map(s => (s.target_word || '').toLowerCase()))]
      await open(`${TANK}&sel=L12C2`)
      await tab('Members').click()
      await seen(tables().getByText('Members of L12C2'), 'no members heading')
      await seen(tables().getByText(/50 of \d+/), 'not a page at a time')
      const bold = await tables().locator('span').evaluateAll(list => list.filter(el => el.style.fontWeight === 'bold' && el.style.color).map(el => el.textContent.toLowerCase()))
      expect(bold.length >= 50, `${bold.length} words stand out in a page of 50 sentences`)
      const strange = bold.filter(text => !words.includes(text))
      expect(!strange.length, `a word stands out that is no target word of the capture: "${strange[0]}"`)
    })

    await check(size, 'Expert fingerprints: one value set against the rest (by class), and the grid saved with what it compares', async () => {
      await open(TANK)
      await tab('Expert fingerprints').click()
      await address('tab', 'experts')
      const of = tables().locator('span', { hasText: /^Fingerprint of$/ }).locator('xpath=following-sibling::select[1]')
      const minus = tables().locator('span', { hasText: /^minus$/ }).locator('xpath=following-sibling::select[1]')
      await seen(of, 'the fingerprint has no population to choose')
      const value = await of.locator('option').evaluateAll(list => list.map(o => ({ id: o.value, label: o.textContent })).find(o => o.id.startsWith('axis:')))
      expect(value, 'no axis value is offered as a population')
      await of.selectOption(value.id)
      await seen(minus.locator('option', { hasText: 'the rest (by class)' }), 'by class is not offered for an axis value')
      await minus.selectOption({ label: 'the rest (by class)' })
      const menu = tables().getByRole('button', { name: 'Export ▾' }).first()
      await until(async () => !(await menu.isDisabled()), 'the grid did not come')
      await page.waitForTimeout(800)
      await shot(size, 'room-fingerprint-by-class')
      const file = await savedFrom(menu, 'JSON data')
      expect(file.name === `${TANK_SESSION}_tank-k5-n15_fingerprint.json`, `the file is ${file.name}`)
      const data = JSON.parse(file.bytes.toString('utf8'))
      expect(data.recipe.populations.a === value.label && data.recipe.populations.b === 'the rest', `the file says it compares ${JSON.stringify(data.recipe.populations)}`)
      expect(Array.isArray(data.recipe.outlined), 'the file does not list the experts beyond chance')
      const sums = data.grid.map(row => row.reduce((sum, v) => sum + v, 0))
      expect(data.grid.length === data.layers.length && sums.every(sum => Math.abs(sum) < 1e-3), `the grid is not a difference of two fingerprints at every layer (its rows sum to ${sums.slice(0, 3).map(v => v.toFixed(3)).join(', ')}…)`)
      const picture = await savedFrom(menu, 'PNG image')
      expect(picture.name === `${TANK_SESSION}_tank-k5-n15_fingerprint.png` && picture.bytes.toString('latin1').includes('iTXtrecipe'), `the picture (${picture.name}) does not hold its recipe`)
      await tab('Members').click()
      await address('tab', null)
    })

    await check(size, 'a chart saved as a PNG and as an SVG: each file holds its recipe, which names the capture and the lens', async () => {
      await open(TANK)
      const menu = page.getByRole('button', { name: 'Export ▾' }).first()
      const png = await savedFrom(menu, 'PNG image')
      const inside = png.bytes.toString('latin1')
      expect(png.name === `${TANK_SESSION}_tank-k5-n15_clusters.png` && inside.startsWith('\x89PNG'), `the picture is ${png.name}`)
      expect(inside.includes('iTXtrecipe') && inside.includes(TANK_SESSION) && inside.includes('tank-k5-n15'), 'the PNG does not hold a recipe naming the capture and the lens')
      const svg = await savedFrom(menu, 'SVG drawing')
      const drawing = svg.bytes.toString('utf8')
      expect(svg.name === `${TANK_SESSION}_tank-k5-n15_clusters.svg` && drawing.trimStart().startsWith('<svg'), `the drawing is ${svg.name}`)
      expect(drawing.includes('CDATA') && drawing.includes(TANK_SESSION) && drawing.includes('tank-k5-n15'), 'the SVG does not hold a recipe naming the capture and the lens')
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

  // The entrance hall's map (ROOM-46): drawn across the pane's full width, keeping its shape; the pane
  // scrolls down to the rest of the building when it does not fit, and never sideways. At the two sizes
  // the app is laid out for, a room's name is drawn at least 9 pixels tall
  for (const size of [...SIZES, { name: '900x1000', width: 900, height: 1000 }]) {
    await page.setViewportSize({ width: size.width, height: size.height })
    await check(size, "the hall's map is drawn across the pane's width, and the pane scrolls to the rest of the building", async () => {
      await page.goto(`${APP}/rooms/entrance_hall`)
      const map = page.getByRole('region', { name: 'Map of the institute' })
      const plan = page.getByRole('group', { name: 'Floor plan of the institute' })
      await plan.waitFor({ timeout: 15000 })
      await still(plan)
      const drawn = await plan.evaluate(svg => {
        const pane = svg.closest('section')
        const style = getComputedStyle(pane)
        const inner = pane.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        const box = svg.getBoundingClientRect()
        const view = svg.viewBox.baseVal
        const names = [...svg.querySelectorAll('g[role=button] text')]
        const rooms = [...svg.querySelectorAll('g[role=button]')].map(g => ({ name: g.getAttribute('aria-label'), bottom: g.getBoundingClientRect().bottom }))
        return {
          inner, width: box.width, height: box.height, own: view.width, shape: view.height / view.width,
          letters: names.length ? parseFloat(getComputedStyle(names[0]).fontSize) * names[0].getScreenCTM().a : 0,
          sideways: pane.scrollWidth - pane.clientWidth, down: pane.scrollHeight - pane.clientHeight,
          lowest: rooms.sort((x, y) => y.bottom - x.bottom)[0].name,
        }
      })
      const widest = Math.min(drawn.inner, drawn.own * 1.4)
      expect(Math.abs(drawn.width - widest) <= 1, `the drawing is ${Math.round(drawn.width)} pixels wide; the pane allows ${Math.round(widest)}`)
      expect(Math.abs(drawn.height - drawn.width * drawn.shape) <= 1, `the drawing does not keep its shape (${Math.round(drawn.width)} by ${Math.round(drawn.height)})`)
      expect(drawn.sideways <= 1, `the pane scrolls sideways by ${drawn.sideways} pixels`)
      if (size.width >= 1280) expect(drawn.letters >= 9, `a room's name is drawn ${drawn.letters.toFixed(1)} pixels tall`)
      const outer = await map.boundingBox()
      const low = plan.getByRole('button', { name: drawn.lowest, exact: true })
      const before = await low.boundingBox()
      if (before.y + before.height > outer.y + outer.height + 1) expect(drawn.down > 0, 'the building does not fit and the pane does not scroll')
      await low.scrollIntoViewIfNeeded()
      const after = await low.boundingBox()
      expect(after.y >= outer.y - 1 && after.y + after.height <= outer.y + outer.height + 1, `${drawn.lowest}, the lowest room, is not reached by scrolling (it ends at ${Math.round(after.y + after.height)}; the pane at ${Math.round(outer.y + outer.height)})`)
      notes.push(`${size.name} | the hall's map is ${Math.round(drawn.width)} by ${Math.round(drawn.height)} pixels in a pane ${Math.round(drawn.inner)} wide; a room's name is ${drawn.letters.toFixed(1)} pixels tall; the pane scrolls down ${Math.round(drawn.down)} pixels`)
      await map.evaluate(pane => pane.scrollTo(0, 0))
      await seen(page.getByText('Index'), "the greeter's name is not in the hall")
      await page.screenshot({ path: `/home/emily/OpenLLMRI/screens/new-app/entrance-hall/hall-after-${size.name}.png` })
    })

    // A room that is left ends the reads its page has out (APP-42). The agent's run is the capture whose
    // reads take longest, so some are still out when the reader leaves. Left by the jump box: loading
    // another address would end every request by itself. The bound is a calm machine's, with room to spare
    await check(size, "leaving the observatory while it loads ends the reads its page has out, and the lens workshop's list comes without waiting behind them", async () => {
      const LIST_WITHIN = 6000
      const [session, lens] = TICKS.split('&').map(part => part.split('=')[1])
      const own = r => r.method() === 'GET' && r.url().startsWith(`${API}/api/sessions/${session}/lenses/${lens}/`)
      const out = new Set() // the page's reads of its lens still out
      const ended = []
      const part = r => new URL(r.url()).pathname.split('/').pop()
      const onRequest = r => { if (own(r)) out.add(r) }
      const onFinished = r => { out.delete(r) }
      const onFailed = r => { if (out.delete(r)) ended.push(`${part(r)}: ${r.failure() ? r.failure().errorText : 'failed'}`) }
      page.on('request', onRequest)
      page.on('requestfinished', onFinished)
      page.on('requestfailed', onFailed)
      try {
        await page.goto(`${APP}/rooms/observatory?${TICKS}`)
        const jump = page.getByRole('combobox', { name: 'Jump to a room' })
        await jump.waitFor({ timeout: 30000 })
        await until(() => out.size >= 1, 'the observatory had no read of its lens out', 30000)
        await jump.fill('go lens workshop')
        const had = [...out].map(part)
        const began = Date.now()
        await jump.press('Enter')
        await until(() => path() === '/rooms/lens_workshop', () => `the jump box led to ${path()}`)
        await seen(page.getByRole('navigation', { name: "The capture's lenses" }).getByRole('button'), "the lens workshop's list did not come")
        const took = Date.now() - began
        await page.waitForTimeout(400)
        notes.push(`${size.name} | leaving the observatory with ${had.length} reads out (${had.join(', ')}): ${ended.length} ended, ${out.size} ran on; the lens workshop's list came in ${took} ms`)
        expect(had.length >= 1, 'no read was out when the room was left, so nothing was tried')
        expect(ended.length >= 1 && out.size === 0, `of ${had.length} reads out (${had.join(', ')}), ${ended.length} ended and ${out.size} ran on`)
        expect(ended.every(line => /ERR_ABORTED/.test(line)), `a read ended otherwise: ${ended.join('; ')}`)
        expect(took <= LIST_WITHIN, `the lens workshop's list took ${took} ms, over ${LIST_WITHIN}`)
      } finally {
        page.off('request', onRequest)
        page.off('requestfinished', onFinished)
        page.off('requestfailed', onFailed)
      }
    })
  }

  // What the backend refuses the observatory on a lens, an agent's run and a legacy schema: nothing
  // but what isn't worked out yet, which answers 404
  failed.length = 0
  for (const query of [`${TANK}&sel=L12C2`, TICKS, LEGACY]) {
    await page.goto(`${APP}/rooms/observatory?${query}`)
    await page.waitForTimeout(6000)
  }
  const room = [...new Set(failed)].sort()
  const other = room.filter(request => !request.startsWith('404 '))
  results.push(`both | requests refused in the observatory: none but what isn't worked out yet | ${other.length ? `FAILED: ${other.join(', ')}` : `ok (${room.length} refused)`}`)
  return { results, notes, refused: room, errors: real([...new Set(errors)]).slice(0, 12) }
}
