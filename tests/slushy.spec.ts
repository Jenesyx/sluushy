import { expect, test } from '@playwright/test'
import sharp from 'sharp'

test.beforeEach(({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  page.on('response', (response) => expect(response.status(), response.url()).toBeLessThan(400))
})

test('WebGL tin changes with the picker, keyboard and scroll navigation', async ({ page }) => {
  await page.goto('/')
  const canvas = page.locator('canvas')
  await expect(canvas).toBeVisible()
  const pick = page.locator('.choice')
  // Sample the lower center of the actual rendered lid after interrupting the flips.
  async function lidColor() {
    const buffer = await page.locator('.product').screenshot()
    const { width, height } = await sharp(buffer).metadata()
    const patch = await sharp(buffer)
      .extract({
        left: Math.floor(width * 0.37),
        top: Math.floor(height * 0.6),
        width: Math.floor(width * 0.2),
        height: Math.floor(height * 0.1),
      })
      .resize(1, 1)
      .removeAlpha()
      .raw()
      .toBuffer()
    return Array.from(patch)
  }
  for (const [i, name] of ['Watermelon', 'Lemon', 'Blueberry', 'Mint', 'Apple'].entries()) {
    await pick.nth(i).click()
    await expect(pick.nth(i)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.hero')).toHaveClass('hero ' + name.toLowerCase())
    await expect(page.locator('.front img')).toHaveJSProperty('complete', true)
  }
  await expect
    .poll(async () => {
      const [r, g, b] = await lidColor()
      return g > b + 55 && r > b + 45
    })
    .toBe(true)
  await page.keyboard.press('ArrowDown')
  await expect
    .poll(async () => {
      const [r, g, b] = await lidColor()
      return r > g + 70 && r > b + 35
    })
    .toBe(true)
  await expect(pick.first()).toBeFocused()
  await expect(pick.first()).toHaveAttribute('aria-pressed', 'true')
  await page.getByText('Ingredients & nutrition').click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Watermelon')
  await page.keyboard.press('Escape')
  await page.locator('nav').getByText('Our story').click()
  await expect(page.locator('#story-title')).toBeInViewport()
  await page.getByRole('button', { name: 'Explore Mint' }).click()
  await expect(pick.nth(3)).toBeInViewport()
  await expect(pick.nth(3)).toHaveAttribute('aria-pressed', 'true')
  await expect(canvas).toBeVisible()
})

test('the demo bag persists, edits quantities, reviews and clears', async ({ page }) => {
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name })
  await button('Increase quantity').click()
  await button('Add to bag').click()
  await expect(page.locator('.bag-subtotal')).toContainText('€7.80')
  await page.keyboard.press('Escape')
  await button('Lemon').first().click()
  await button('Add to bag').click()
  await expect(page.locator('.bag-subtotal')).toContainText('€11.70')
  await page.reload()
  await page.locator('button.bag').click()
  await button('Decrease Watermelon').click()
  await button('Remove Lemon').click()
  await expect(page.locator('.bag-subtotal')).toContainText('€3.90')
  await button('Demo checkout').click()
  await button('Edit bag').click()
  await button('Demo checkout').click()
  await button('Confirm demo order').click()
  await expect(page.getByText('Order confirmed!')).toBeVisible()
  await button('Back to flavors').click()
  await expect(page.locator('.bag strong')).toHaveText('0')
})

test('mobile swipe, menu, FAQ and reduced-motion fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (type: string, ...args: unknown[]) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...args])
      },
    })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const stage = page.locator('.stage')
  await stage.dispatchEvent('touchstart', { touches: [{ identifier: 0, clientX: 300, clientY: 300 }] })
  await stage.dispatchEvent('touchend', {
    changedTouches: [{ identifier: 0, clientX: 70, clientY: 310 }],
  })
  await expect(page.locator('.tin-fallback img')).toHaveAttribute('src', '/art/lemon.webp')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('nav').getByText('FAQ').click()
  const faq = page.getByText('Where do you deliver?')
  await expect(faq).toBeInViewport()
  await faq.click()
  await expect(page.getByText(/Slushy is a fictional brand made/)).toBeVisible()
  await page.getByText('Back to top').click()
  for (const width of [320, 375, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
]) {
  test(
    'Opening reverses and supports selecting another flavor at ' + viewport.width + 'px',
    async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/')
      await expect(page.locator('canvas')).toBeVisible()
      const distance = await page.locator('#open-tin').evaluate((el) => el.getBoundingClientRect().top)
      const scroll = async (progress: number) => {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), distance * progress)
        await page.waitForTimeout(620)
        const hero = await page.locator('.hero').boundingBox()
        expect(Math.abs(hero!.y)).toBeLessThan(2)
      }
      async function frame() {
        return sharp(await page.locator('.product').screenshot())
          .resize(64, 64)
          .removeAlpha()
          .raw()
          .toBuffer()
      }
      const difference = (a: Buffer, b: Buffer) =>
        a.reduce((total, x, i) => total + Math.abs(x - b[i]), 0) / a.length
      // Exclude the continuous fruit and pellet animation from the reversal comparison.
      await page.addStyleTag({ content: '.piece { display:none !important }' })
      const closed = await frame()
      await scroll(0.54)
      const midway = await frame()
      await scroll(0.99)
      const open = await frame()
      expect(difference(closed, midway)).toBeGreaterThan(15)
      expect(difference(midway, open)).toBeGreaterThan(5)
      await scroll(0.54)
      expect(difference(midway, await frame())).toBeLessThan(5)
      await scroll(0)
      expect(difference(closed, await frame())).toBeLessThan(5)
      await scroll(0.95)
      await page.locator('.choice').nth(3).click()
      await expect(page.locator('.choice').nth(3)).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(async () => difference(open, await frame())).toBeGreaterThan(58)
    },
  )
}
