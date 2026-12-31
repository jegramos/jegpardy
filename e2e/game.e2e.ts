import { expect, test, type Page } from '@playwright/test'

const sizes = {
  phone: { width: 390, height: 844 },
  sideways: { width: 844, height: 390 },
  laptop: { width: 1280, height: 720 },
}

const GAME = 'jegpardy:game'

/** Opens the home page and closes the guide that greets a first visit. */
async function openHome(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

async function startGame(page: Page) {
  await openHome(page)
  await page.goto('/boards/sample-pinoy-party/play')
  await page.getByRole('button', { name: 'Start the game' }).click()
  await expect(page.locator('button[data-card]').first()).toBeVisible()
}

/** Changes the saved game and loads it again. */
async function editGame(page: Page, change: string) {
  await page.evaluate(`{
    const saved = JSON.parse(localStorage.getItem('${GAME}'))
    const game = saved.state.game
    ${change}
    localStorage.setItem('${GAME}', JSON.stringify(saved))
  }`)
  await page.reload()
}

/** Whether nothing covers or cuts off the top and bottom of the element. */
function fullyVisible(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const box = element.getBoundingClientRect()
    const x = box.x + box.width / 2
    return [box.top + 3, box.bottom - 3].every((y) =>
      element.contains(document.elementFromPoint(x, y)),
    )
  })
}

const sidewaysOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

for (const [name, viewport] of Object.entries(sizes)) {
  test.describe(name, () => {
    test.use({ viewport })

    test('plays a card and shows the answer of a very long question', async ({ page }) => {
      await startGame(page)
      await editGame(
        page,
        `game.powerCards = []
         game.board.columns[0].cards[0].question = 'A very long question. '.repeat(60)`,
      )
      await page.locator('button[data-card="0-0"]').click()
      await page.getByRole('button', { name: 'Show answer' }).click()
      await expect.poll(() => fullyVisible(page, 'p[data-answer] >> nth=0')).toBe(true)
      await page.keyboard.press('1')
      await page.keyboard.press('Enter')
      await page.getByRole('button', { name: 'Back to the board' }).click()
      await expect(page.locator('button[data-card="0-0"]')).toHaveCount(0)
      expect(await sidewaysOverflow(page)).toBeLessThanOrEqual(0)
    })

    test('draws a power-up and carries on', async ({ page }) => {
      await startGame(page)
      await editGame(page, `game.powerCards = ['0-0']`)
      await page.locator('button[data-card="0-0"]').click()
      await page.getByRole('button', { name: 'Show answer' }).click()
      await page.keyboard.press('1')
      await page.keyboard.press('Enter')
      await page.getByRole('button', { name: 'Skip' }).click()
      await expect(
        page.getByRole('region', { name: 'Power-up' }).getByRole('heading'),
      ).toBeVisible()
    })
  })
}

test('caps the teams and the board size', async ({ page }) => {
  await openHome(page)
  await page.goto('/boards/sample-pinoy-party/play')
  const addTeam = page.getByRole('button', { name: 'Add team' })
  while (await addTeam.isEnabled()) await addTeam.click()
  await expect(page.locator('input[maxlength="40"]')).toHaveCount(8)

  await page.goto('/boards/sample-pinoy-party')
  const addColumn = page.getByRole('button', { name: 'Add column' })
  while (await addColumn.isEnabled()) await addColumn.click()
  await expect(page.getByRole('textbox', { name: /^Category \d/ })).toHaveCount(6)
})

test('downloads a backup and restores it', async ({ page }) => {
  await openHome(page)
  const boards = page.getByRole('link', { name: /^Edit / })
  await expect(boards.first()).toBeVisible()
  const count = await boards.count()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Back up all boards' }).click(),
  ])
  await page.getByLabel('Backup file to restore').setInputFiles(await download.path())
  await expect(boards).toHaveCount(count * 2)
})

test('refuses pasted points it can’t use', async ({ page }) => {
  await openHome(page)
  await page.getByRole('button', { name: 'Paste from a spreadsheet' }).click()
  await page.getByLabel('Cells').fill('A\tquestion\tanswer\tabc')
  await expect(page.getByRole('status').filter({ hasText: 'points must be' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Create board' })).toBeDisabled()
})

test('survives a refresh without a connection', async ({ page, context }) => {
  await startGame(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  // Wait until the page and everything it uses has been stored.
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const used = performance
          .getEntriesByType('resource')
          .map((entry) => new URL(entry.name).pathname)
          .filter((path) => path.startsWith('/_next/static/'))
        const paths = [location.pathname, ...used]
        const hits = await Promise.all(paths.map((path) => caches.match(path)))
        return hits.filter((hit) => !hit).length
      }),
    )
    .toBe(0)
  await context.setOffline(true)
  await page.reload()
  await page.locator('button[data-card="0-0"]').click()
  await expect(page.getByRole('button', { name: 'Show answer' })).toBeVisible()
})

test.describe('opening the editor', () => {
  // Playwright can't hold back requests that pass through a service worker.
  // On a screen this low, no link to a board is in view to load the editor early.
  test.use({ viewport: sizes.sideways, serviceWorkers: 'block' })

  test('opens a new board without the server, even after a long wait', async ({ page }) => {
    await page.clock.install()
    await openHome(page)
    await page.waitForLoadState('networkidle')
    await page.route('**/boards/**', () => {})
    await page.clock.fastForward('01:00:00')
    await page.getByRole('button', { name: 'New board', exact: true }).click()
    await expect(page.getByLabel('Board name')).toHaveValue('New board')
  })

  test('shows that a board is opening and makes only one', async ({ page }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/boards/**', async (route) => {
      await held
      await route.continue()
    })
    await openHome(page)
    await page.getByRole('button', { name: 'New board', exact: true }).dblclick()
    await expect(page.getByRole('button', { name: 'Opening…' })).toBeDisabled()
    await expect(page.getByRole('link', { name: 'Edit New board' })).toHaveCount(1)
    release()
    await expect(page.getByLabel('Board name')).toHaveValue('New board')
  })
})

test('starts the game without waiting for the server', async ({ page }) => {
  await openHome(page)
  await page.goto('/boards/sample-pinoy-party/play')
  await page.waitForLoadState('networkidle')
  // Only what was fetched ahead of the tap can arrive now.
  await page.route('**/*', (route) =>
    route.request().headers()['next-router-prefetch'] ? route.continue() : undefined,
  )
  await page.getByRole('button', { name: 'Start the game' }).click()
  await expect(page.locator('button[data-card]').first()).toBeVisible()
})
