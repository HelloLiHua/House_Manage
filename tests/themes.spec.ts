import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { initialPlan } from '../src/model'

const options = [ ['draft', '建筑制图'], ['minimal', '现代极简'], ['paper', '日式纸感'], ['dark', '深色工程'] ] as const
async function openPicker(page: Page) { await page.getByRole('button', { name: '切换界面风格' }).click() }
async function selectTheme(page: Page, name: string) { await page.getByRole('radio', { name, exact: true }).check() }
async function exportFile(page: Page, name: RegExp) {
  await page.getByRole('button', { name: '导出方案', exact: true }).click()
  const downloaded = page.waitForEvent('download')
  await page.getByRole('button', { name }).click()
  return readFile((await (await downloaded).path())!, 'utf8')
}

test('four themes update the interface and drawing, persist, and leave plan and history intact', async ({ page }) => {
  const sample = initialPlan()
  sample.items[0].color = '#ff8833'
  sample.rooms[0].color = '#aabbcc'
  await page.addInitScript(p => {
    if (!localStorage.getItem('roomly.plan.v1')) localStorage.setItem('roomly.plan.v1', JSON.stringify(p))
  }, sample)
  await page.goto('/')
  await page.getByLabel('方案名称').fill('主题检查')
  await expect(page.getByText('已保存至本机', { exact: true })).toBeVisible()
  const stored = await page.evaluate(() => localStorage.getItem('roomly.plan.v1'))
  const backgrounds = new Set<string>(), walls = new Set<string>()
  for (const [id, name] of options) {
    await openPicker(page); await selectTheme(page, name)
    await expect(page.locator('html')).toHaveAttribute('data-theme', id)
    await expect(page.getByRole('radio', { name, exact: true })).toBeChecked()
    await page.getByRole('button', { name: '完成', exact: true }).click()
    backgrounds.add(await page.locator('.canvas-shell').evaluate(el => getComputedStyle(el).backgroundColor))
    walls.add(await page.locator('.wall-shape line').nth(1).evaluate(el => getComputedStyle(el).stroke))
    await expect(page.getByRole('button', { name: '切换界面风格' })).toBeFocused()
    await page.screenshot({ path: `work/theme-${id}-desktop.png` })
  }
  expect(backgrounds.size).toBe(4); expect(walls.size).toBe(4)
  expect(await page.evaluate(() => localStorage.getItem('roomly.plan.v1'))).toBe(stored)
  await page.getByRole('button', { name: '撤销', exact: true }).click()
  await expect(page.getByLabel('方案名称')).toHaveValue(sample.name)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#202934')
  await expect(page.getByRole('button', { name: '切换界面风格' })).toContainText('深色工程')
})

test('theme picker supports keyboard navigation, traps focus, and does not move selected furniture', async ({ page }) => {
  await page.goto('/')
  const item = page.getByTestId('item-sofa'), before = await item.getAttribute('transform')
  await openPicker(page)
  await expect(page.getByRole('radio', { name: '建筑制图', exact: true })).toBeFocused()
  await page.getByRole('dialog').screenshot({ path: 'work/theme-picker.png' })
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: '现代极简', exact: true })).toBeChecked()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: '完成', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: '关闭对话框' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('button', { name: '完成', exact: true })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '切换界面风格' })).toBeFocused()
  expect(await item.getAttribute('transform')).toBe(before)
  await expect(page.getByRole('button', { name: '撤销', exact: true })).toBeDisabled()
})

test('invalid preference falls back and unavailable storage still allows theme changes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('roomly.theme.v1', 'missing-theme'))
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'draft')
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException('Denied', 'SecurityError') }
    Storage.prototype.setItem = () => { throw new DOMException('Denied', 'SecurityError') }
  })
  await page.reload(); await openPicker(page); await selectTheme(page, '深色工程')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('dialog')).toContainText('浏览器未能保存偏好')
  expect(errors).toEqual([])
})

test('dark theme exports a self-contained white SVG with original colors and unchanged JSON', async ({ page }) => {
  const sample = initialPlan()
  sample.windows = [{ id: 'test-window', wallId: sample.walls[0].id, offset: 300, width: 100, height: 150, sillHeight: 90 }]
  sample.items[0].color = '#ff8833'
  await page.addInitScript(p => localStorage.setItem('roomly.plan.v1', JSON.stringify(p)), sample)
  await page.goto('/'); await openPicker(page); await selectTheme(page, '深色工程')
  await page.getByRole('button', { name: '完成', exact: true }).click()
  const json = await exportFile(page, /可编辑方案/)
  expect(JSON.parse(json)).toEqual(sample)
  const svg = await exportFile(page, /平面图.*SVG/)
  expect(svg).not.toContain('var('); expect(svg).not.toContain('color-mix(')
  expect(svg).not.toContain('data-selection-overlay')
  const details = await page.evaluate(raw => {
    const doc = new DOMParser().parseFromString(raw, 'image/svg+xml')
    return {
      error: !!doc.querySelector('parsererror'), white: doc.querySelector('[data-export-background]')?.getAttribute('fill'),
      color: doc.querySelector('[data-testid="item-sofa"] rect')?.getAttribute('fill'),
      window: !!doc.querySelector('.window-symbol'), compass: !!doc.querySelector('.compass-rose'),
    }
  }, svg)
  expect(details).toEqual({ error: false, white: '#ffffff', color: '#ff8833', window: true, compass: true })
  await page.setContent(svg)
  await page.screenshot({ path: 'work/theme-export.png', fullPage: true })
})

test('theme picker fits a narrow screen in all four styles', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/')
  for (const [id, name] of options) {
    await openPicker(page); await selectTheme(page, name)
    const bounds = await page.getByRole('dialog').boundingBox()
    expect(bounds!.x).toBeGreaterThanOrEqual(0); expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390)
    await expect(page.getByRole('button', { name: '完成', exact: true })).toBeInViewport()
    await page.screenshot({ path: `work/theme-${id}-picker-mobile.png` })
    await page.getByRole('button', { name: '完成', exact: true }).click()
    await page.screenshot({ path: `work/theme-${id}-mobile.png` })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  }
})
