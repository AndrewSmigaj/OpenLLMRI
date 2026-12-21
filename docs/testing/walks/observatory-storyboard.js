// The observatory's storyboard: the pictures a critic gate reads (docs/testing/critics/observatory-*.md).
// Each picture is one state a user reaches by hand, taken once the charts have come to rest and with
// the mouse parked, at 1600 x 900 (one more at 1280 x 800). Run it with the Playwright tool's
// "run code" call (filename: this file) while the backend (no model needed) and the app are up. It
// reads lenses that are in this lake and changes nothing there. Pictures go into
// screens/new-app/observatory/critic/<ROUND>/; it returns one line per picture: its file and what the
// user did to get there.
async (page) => {
  const APP = 'http://localhost:5173'
  const ROUND = 'round-2'
  const SHOTS = `/home/emily/OpenLLMRI/screens/new-app/observatory/critic/${ROUND}`
  const TANK = 'session=session_1434a9be&lens=tank-k5-n15'
  const ANIMALS = 'session=session_6e485e10&lens=animals-k8-n15-tuned'
  const TICKS = 'session=session_b629b6c5&lens=friend-foe-t1'
  const lines = []

  // The 3-D view's panel; when it fills the room it is the workspace itself
  let filled3d = false
  const space = () => page.locator(filled3d ? '[data-panel][id="workspace"]' : '[data-panel][id="d3"]')
  const tables = () => page.locator('[data-panel][id="lower"]')
  const park = async () => { await page.mouse.move(700, 20); await page.waitForTimeout(250) }
  const foldDock = async () => {
    const dock = page.getByRole('button', { name: /MUD terminal/ })
    if (/fold\s*$/.test(await dock.innerText())) await dock.click()
    await page.waitForTimeout(400)
  }
  // Opens the room at an address; the terminal dock is folded unless `dock` asks for it open
  const open = async (query, { dock = false, wait = 2600 } = {}) => {
    await page.goto(`${APP}/rooms/observatory?${query}`)
    filled3d = /fill=d3/.test(query)
    await page.locator('[data-panel] canvas').first().waitFor({ timeout: 20000 }) // a filled panel has no fold control to wait for
    if (!dock) await foldDock()
    await park()
    await page.waitForTimeout(wait)
  }
  const shot = async (name, did) => {
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
    lines.push(`${name}.png | ${did}`)
  }
  const canvas = async () => space().locator('canvas').last().boundingBox()
  // A turn of the 3-D view by hand: a drag of (dx, dy) pixels from the middle of the plot
  const turn = async (dx, dy) => {
    const box = await canvas()
    const [x, y] = [box.x + box.width / 2, box.y + box.height * 0.8]
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 10 })
    await page.mouse.up()
    await park()
    await page.waitForTimeout(1400) // the turn glides to a stop
  }
  const slide = async (name, presses) => {
    const slider = space().getByRole('slider', { name })
    await slider.focus()
    for (let i = 0; i < presses; i++) await page.keyboard.press('ArrowRight')
    await park()
    await page.waitForTimeout(1200)
  }
  const tipAt = async (x, y) => {
    await page.mouse.move(x, y)
    await page.waitForTimeout(25)
    return page.evaluate(() => [...document.querySelectorAll('div')].filter(d => d.style.position === 'absolute'
      && d.style.display !== 'none' && /Click to (select the node|light its path)/.test(d.innerText)).map(d => d.innerText)[0] ?? null)
  }
  // Leaves the mouse on the mark of a cluster whose hover carries a written headline (or any mark)
  const hoverMark = async wanted => {
    const box = await canvas()
    for (let y = box.y + 8; y < box.y + box.height - 6; y += 9) {
      for (let x = box.x + 8; x < box.x + box.width - 6; x += 9) {
        const tip = await tipAt(x, y)
        if (!tip || !/Click to select the node/.test(tip) || !wanted.test(tip)) continue
        await page.mouse.move(x - 1, y)
        await page.waitForTimeout(120)
        await page.mouse.move(x, y)
        await page.waitForTimeout(500)
        return tip.split('\n')[0]
      }
    }
    return null
  }

  // Leaves the mouse on a bar of the cluster chart whose hover names a node like `wanted`
  const hoverBar = async wanted => {
    const box = await page.locator('.sankey-chart').first().boundingBox()
    const tip = () => page.evaluate(() => [...document.querySelectorAll('div')].filter(d => d.style.position === 'absolute'
      && d.style.display !== 'none' && d.style.opacity !== '0' && /^\s*L\d+C\d+/.test(d.innerText)).map(d => d.innerText)[0] ?? null)
    for (let y = box.y + 20; y < box.y + box.height - 10; y += 12) {
      for (let x = box.x + box.width * 0.4; x < box.x + box.width * 0.62; x += 5) {
        await page.mouse.move(x, y)
        await page.waitForTimeout(25)
        const text = await tip()
        if (!text || /→/.test(text.split('\n')[0]) || !wanted.test(text.split('\n')[0])) continue
        await page.waitForTimeout(500)
        return text.split('\n')[0].trim()
      }
    }
    return null
  }

  await page.setViewportSize({ width: 1600, height: 900 })

  // ---- the tank lens: one word in five senses, 499 sentences, five clusters a layer ----
  await open(TANK, { dock: true })
  await shot('01-room-as-it-opens', 'opened the observatory on the tank lens; nothing else touched (the terminal dock is open, as the app starts)')
  await open(TANK)
  await shot('02-room-dock-folded', 'folded the terminal dock; layers 0 to 6 in view')
  await open(`${TANK}&layer=9`)
  await shot('03-room-layers-9-15', 'pressed layer 9 on the layer strip: layers 9 to 15 in view')
  await open(`${TANK}&layer=18`)
  await shot('04-room-layers-18-output', 'pressed layer 18: layers 18 to 23 and the output column in view')
  await open(`${TANK}&fill=charts`)
  await shot('05-charts-fill-layers-0-6', 'pressed the control that fills the room with the two charts (clusters above, experts below)')
  await open(`${TANK}&fill=charts&layer=9`)
  await shot('06-charts-fill-layers-9-15', 'the charts filling the room, layers 9 to 15')
  await open(`${TANK}&fill=charts&zoom=12&layer=6`)
  await shot('07-charts-fill-12-layers', 'the charts filling the room, thirteen layers in view from layer 6')
  await open(`${TANK}&fill=charts&zoom=24`)
  await shot('08-charts-fill-24-layers', 'the charts filling the room, all 24 layers in view')
  await open(`${TANK}&fill=charts&color=register&layer=9`)
  await shot('09-charts-fill-colour-register', 'chose "register" in the Colour list: the same charts coloured by the sentence register')

  await open(`${TANK}&fill=d3`)
  await shot('10-3d-fill-colour-node', 'pressed the control that fills the room with the 3-D view; trajectories coloured by node (the default)')
  await space().getByRole('radio', { name: 'label', exact: true }).click()
  await park(); await page.waitForTimeout(1500)
  await shot('11-3d-fill-colour-label', 'pressed "label" under Colour by: trajectories coloured by the sense of the word')
  await turn(70, -12)
  await shot('12-3d-fill-turned', 'dragged the plot to turn it to the side')
  await turn(0, 110)
  await shot('13-3d-fill-from-above', 'dragged again to look from above')
  await open(`${TANK}&fill=d3&layer=9`)
  await space().getByRole('radio', { name: 'label', exact: true }).click()
  await park(); await page.waitForTimeout(1500)
  await shot('14-3d-fill-layers-9-15-label', 'layers 9 to 15 in the 3-D view, coloured by label')
  // Scale alone: the camera keeps the scene in view, so raising both sliders alike shows nothing
  await slide('Scale', 8)
  await shot('15-3d-fill-layers-9-15-spread', 'moved the Scale slider up: each layer is drawn larger against the gap between layers')
  await turn(70, -20)
  await shot('16-3d-fill-layers-9-15-spread-turned', 'turned that spread view to the side')
  await open(`${TANK}&fill=d3&zoom=24`)
  await space().getByRole('radio', { name: 'label', exact: true }).click()
  await park(); await page.waitForTimeout(1800)
  await shot('17-3d-fill-24-layers-label', 'all 24 layers in the 3-D view, coloured by label')

  await open(`${TANK}&layer=10`)
  const hovered = await hoverMark(/\n[A-Z][^\n:]*\n/) // a second line that is a headline, not "label: ..."
    || await hoverMark(/./)
  await shot('18-cluster-hover', `rested the mouse on a cluster's ring in the 3-D view (${hovered || 'no mark met'})`)
  await open(`${TANK}&layer=10&sel=L13C3`)
  await shot('19-node-selected', 'clicked the cluster L13C3: its members light in every chart and its report shows at the right')
  await open(`${TANK}&layer=10&sel=${encodeURIComponent('L13C1>L14C2')}`) // 67 items, of the 191 in L13C1 and the 127 in L14C2
  await shot('20-route-selected', 'clicked the band between L13C1 and L14C2 in the cluster chart: a route selected')
  await open(`${TANK}&layer=10&tab=routes`)
  await page.getByRole('button', { name: 'P2', exact: true }).first().click() // P1 is the trunk most items take
  await park(); await page.waitForTimeout(1500)
  await shot('21-pipeline-lit', 'opened the "Pipes and hubs" tab and pressed the pipeline chip P2: the chain of experts and its sentences light')
  await open(`${TANK}&layer=10&tab=experts&sel=L13C3`)
  await shot('22-expert-fingerprints', 'the "Expert fingerprints" tab with L13C3 selected')
  await open(`${TANK}&layer=10&sel=L13C3`)
  await tables().getByText(/commander ordered/).first().click()
  await park(); await page.waitForTimeout(1500)
  await shot('23-sentence-selected', 'clicked one sentence in the Members list: its path lights across the layers')
  await open(TANK)
  await space().getByRole('button', { name: 'More settings of the 3-D view' }).click()
  await page.waitForTimeout(500)
  await shot('24-3d-more-settings', 'pressed "More" on the 3-D view\'s title line')
  await page.keyboard.press('Escape')

  // ---- a second lens: 524 animal words, eight classes, the cluster count varying by layer ----
  await open(ANIMALS)
  await shot('25-animals-room', 'chose another capture and lens (animal words in eight classes); layers 0 to 6')
  await open(`${ANIMALS}&fill=charts&layer=12`)
  await shot('26-animals-charts-fill-layers-12-18', 'the charts filling the room, layers 12 to 18')
  await open(`${ANIMALS}&fill=d3&layer=12`)
  await space().getByRole('radio', { name: 'label', exact: true }).click()
  await park(); await page.waitForTimeout(1800)
  await shot('27-animals-3d-fill-layers-12-18-label', 'the 3-D view filling the room, layers 12 to 18, coloured by label')
  await open(`${ANIMALS}&fill=d3&zoom=24`)
  await space().getByRole('radio', { name: 'label', exact: true }).click()
  await park(); await page.waitForTimeout(2200)
  await shot('28-animals-3d-fill-24-layers-label', 'all 24 layers of the animals lens in the 3-D view, coloured by label')

  // ---- a lens built on an agent's second tick, reading its first ----
  await open(`${TICKS}&step=0`)
  await shot('29-ticks-read-tick-0', 'a lens on an agent\'s runs (friend or foe), with "Tick 0" pressed: a tick the lens was not built on, read through it')

  // ---- the charts' own reading aids ----
  await open(`${TANK}&fill=charts&layer=9&stripes=1`)
  await shot('31-charts-fill-stripes', 'switched Stripes on: each cluster and expert bar shows its exact shares as bands')
  const bar = await hoverBar(/L1[1-4]C\d/)
  await shot('32-cluster-bar-hover', `rested the mouse on a cluster's bar in the cluster chart (${bar || 'no bar met'})`)

  await page.setViewportSize({ width: 1280, height: 800 })
  await open(`${TANK}&layer=10&sel=L13C3`)
  await shot('30-node-selected-1280', 'the same selection as picture 19 in a 1280 x 800 window')
  await page.setViewportSize({ width: 1600, height: 900 })
  return lines
}
