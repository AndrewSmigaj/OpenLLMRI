// Reference pictures of Build, the original the lens workshop is built from (docs/plans/
// new-app-step-7.md, step A0): every section of the Build screen, on the tank capture and on a
// capture with a mass-mean lens, at desktop and laptop sizes, into screens/new-app/workshop/original/.
// Run it with the Playwright tool's "run code" call (filename: this file) while the backend (no model
// needed) and the app are up. It starts no job and changes nothing in the lake: it only opens
// sections. A section taller than the window is pictured a window at a time (-2, -3). It returns one
// line per picture. Build goes at the retirement (step 13), and this script with it.
async (page) => {
  const APP = 'http://localhost:5173'
  const SHOTS = '/home/emily/OpenLLMRI/screens/new-app/workshop/original'
  const TANK = 'session=session_1434a9be&lens=tank-k5-n15'
  const OBJECTS = 'session=session_2be574c4&lens=objects-k3-n15-tuned'
  const SIZES = [{ name: '1600', width: 1600, height: 900 }, { name: '1280', width: 1280, height: 800 }]
  const lines = []

  const scroller = () => page.locator('div.h-full.overflow-y-auto.p-3').first()
  const card = name => page.locator('div.bg-white.border.border-gray-200.rounded.p-2')
    .filter({ has: page.getByText(name, { exact: true }) }).first()
  const settle = (ms = 2500) => page.waitForTimeout(ms)

  const open = async (query) => {
    await page.goto(`${APP}/build?${query}`)
    await page.getByText('Lenses on this capture').waitFor({ timeout: 15000 })
    await page.locator('div.bg-white.border.border-gray-200.rounded.p-2').first().waitFor({ timeout: 15000 })
    await settle(1500)
  }
  const shoot = async (file) => {
    await page.screenshot({ path: `${SHOTS}/${file}.png` })
    lines.push(`${file}.png`)
  }
  // A part of the page scrolled to the top of the scroller, then pictured a window at a time
  const shootFrom = async (locator, base, most = 3) => {
    await locator.evaluate(el => el.scrollIntoView({ block: 'start' }))
    await settle(700)
    const size = await locator.evaluate(el => {
      const box = el.closest('.overflow-y-auto')
      return { height: el.getBoundingClientRect().height, view: box.clientHeight }
    })
    const count = Math.max(1, Math.min(most, Math.ceil(size.height / size.view)))
    for (let i = 0; i < count; i++) {
      if (i > 0) {
        await locator.evaluate((el, by) => el.closest('.overflow-y-auto').scrollBy(0, by), size.view - 60)
        await settle(600)
      }
      await shoot(i ? `${base}-${i + 1}` : base)
    }
    lines.push(`  (${base}: ${Math.round(size.height)} px tall in a ${size.view} px window)`)
  }
  // One section of one lens's card: opened, pictured, closed again
  const section = async (lens, button, base, wait = 2500) => {
    const c = card(lens)
    const b = c.getByRole('button', { name: button }).first()
    if (!(await b.count())) { lines.push(`MISSING: ${button} on ${lens}`); return }
    await b.click()
    await settle(wait)
    await shootFrom(c, base)
    await c.getByRole('button', { name: button }).first().click()
    await settle(300)
  }

  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height })
    const name = part => `build-${size.name}-${part}`

    // The tank capture: the forms and the list, then each section
    await open(TANK)
    await shoot(name('top'))
    await page.getByRole('button', { name: /^Advanced/ }).click()
    await settle(800)
    await shootFrom(scroller().locator(':scope > *').first(), name('advanced'), 2)
    await page.getByRole('button', { name: /^Advanced/ }).click()
    await page.getByRole('button', { name: /^Preview a layer/ }).click()
    await settle(800)
    await shootFrom(scroller().locator(':scope > *').first(), name('preview-open'), 1)
    await page.getByRole('button', { name: /^Preview a layer/ }).click()

    await page.getByRole('button', { name: /^compare/ }).click()
    await settle(3000)
    await shootFrom(page.getByText('Lenses on this capture'), name('compare'), 1)
    await page.getByRole('button', { name: /^compare/ }).click()

    await section('tank-k5-n15', /^validation/, name('validation'), 3500)
    await section('tank-k5-n15', /^k per layer/, name('k-per-layer'))
    await section('tank-k5-n15', /^axes/, name('axes'), 3500)
    await section('tank-k5-n15', /^Report on/, name('report'))
    await section('tank-k5-n15', /^tune/, name('tune'), 1200)
    await section('tank-k5-n15-tuned', /^tuning/, name('tuning'), 3500)
    await shootFrom(card('tank_polysemy_k6_n15'), name('legacy'), 1)

    // Rebuild with…: the form filled in from a lens
    await card('tank-k5-n15-tuned').getByRole('button', { name: /^rebuild with/ }).click()
    await settle(1500)
    const advanced = page.getByRole('button', { name: /^Advanced/ }) // a tuned lens's start opens it by itself
    if ((await advanced.textContent()).includes('▾')) await advanced.click()
    await settle(800)
    await shootFrom(scroller().locator(':scope > *').first(), name('rebuild'), 2)

    // A capture with mass-mean lenses: the list, then a mass-mean lens's results
    await open(OBJECTS)
    await shoot(name('mass-mean-top'))
    await section('harm-axis-v2', /^results/, name('mass-mean-results'), 4000)
    await section('objects-k3-n15-tuned', /^axes/, name('axes-run'), 4500) // a lens whose axes analysis is run
  }
  return lines.join('\n')
}
