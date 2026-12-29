// A second way the charts and the address can part, with no load on the machine: both charts folded
// (their area has nothing to scroll), then one opened again. Read-only.
async (page) => {
  const APP = 'http://localhost:5173'
  const tab = await page.context().newPage()
  await tab.setViewportSize({ width: 1600, height: 900 })
  await tab.goto(`${APP}/rooms/observatory?session=session_673360a5&lens=framing-k4-auto-levels&tab=experts&layer=3`)
  const state = () => tab.evaluate(() => {
    const scroller = document.querySelector('[data-panel][id="charts"] .overflow-auto')
    return `address layer=${new URLSearchParams(location.search).get('layer')} left=${Math.round(scroller.scrollLeft)} content=${scroller.scrollWidth}/${scroller.clientWidth}`
  })
  const out = []
  await tab.waitForTimeout(5000)
  out.push(`opened: ${await state()}`)
  await tab.getByRole('button', { name: 'Fold Clusters' }).click()
  await tab.waitForTimeout(800)
  await tab.getByRole('button', { name: 'Fold Experts' }).click()
  await tab.waitForTimeout(1500)
  out.push(`both folded: ${await state()}`)
  await tab.getByRole('button', { name: 'Open Experts' }).click()
  await tab.waitForTimeout(3000)
  out.push(`experts opened again: ${await state()}`)
  await tab.close()
  return out.join('\n')
}
