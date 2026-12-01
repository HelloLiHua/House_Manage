import { useState } from 'react'
import type { CSSProperties } from 'react'

export const THEME_STORAGE_KEY = 'roomly.theme.v1'
type Palette = Record<`--${string}`, string>

const draft = {
  '--surface': '#ffffff', '--surface-subtle': '#f4f6f8', '--field': '#ffffff',
  '--canvas': '#fafbfd', '--border': '#dce1e7', '--border-strong': '#b9c2ce',
  '--text': '#293442', '--muted': '#627084', '--accent': '#315fbe',
  '--accent-hover': '#244e9f', '--accent-soft': '#eaf0fc', '--on-accent': '#ffffff',
  '--success': '#39765b', '--success-soft': '#edf6f1', '--danger': '#ad4a37', '--danger-soft': '#fbefeb',
  '--shadow': '#182b4510', '--overlay': '#14223466', '--radius': '4px',
  '--wall': '#465364', '--grid-dot': '#c9d2df', '--grid-line': '#e1e7ef',
  '--floor': '#ffffff', '--floor-line': '#b9c1cc', '--room-color-weight': '32%',
  '--room-label': '#576879', '--dimension': '#617b9a',
  '--object-line': '#677587', '--object-base': '#e8ecf1', '--object-color-weight': '48%',
  '--linen': '#f8f9fb', '--pillow': '#e4e8ee', '--plant-pot': '#e6eae5',
  '--door': '#6d8097', '--door-fill': '#d7e0eb', '--opening': '#f6f8fb',
  '--window': '#437e96', '--window-fill': '#e0f0f6', '--measure': '#986024',
  '--compass-south': '#b6c5db', '--drawing-shadow': '#27384a',
} satisfies Palette

export const themes = [
  { id: 'draft', name: '建筑制图', description: '白色图纸 · 清晰线条', palette: draft },
  { id: 'minimal', name: '现代极简', description: '冷灰留白 · 轻量布局', palette: {
    ...draft, '--surface-subtle': '#f5f5f6', '--canvas': '#eff1f3', '--border': '#e0e2e6',
    '--border-strong': '#bbc0ca', '--text': '#272c35', '--muted': '#666e7c',
    '--accent': '#545d73', '--accent-hover': '#3e4659', '--accent-soft': '#eaecef',
    '--wall': '#626b78', '--grid-dot': '#cbd0d8', '--grid-line': '#e0e4e9',
    '--floor': '#ffffff', '--room-color-weight': '16%', '--object-color-weight': '35%',
    '--dimension': '#737f91', '--compass-south': '#b9bfcc', '--radius': '9px',
  } },
  { id: 'paper', name: '日式纸感', description: '暖白纸面 · 木色家具', palette: {
    ...draft, '--surface': '#fcfaf5', '--surface-subtle': '#f2eee5', '--field': '#fffdf8',
    '--canvas': '#f4f0e7', '--border': '#e2dacd', '--border-strong': '#c3b7a5',
    '--text': '#473e35', '--muted': '#7b6d5e', '--accent': '#a2533e',
    '--accent-hover': '#88422f', '--accent-soft': '#f2e5db', '--success': '#576e4c',
    '--success-soft': '#edf0e5', '--danger': '#a23e31', '--danger-soft': '#f8e7de',
    '--wall': '#786c5d', '--grid-dot': '#d7cdbd', '--grid-line': '#e8dfd1',
    '--floor': '#f8f4eb', '--floor-line': '#ad987d', '--room-color-weight': '65%',
    '--room-label': '#85725e', '--dimension': '#967957', '--object-line': '#8b755e',
    '--object-base': '#dfd0b9', '--object-color-weight': '72%', '--linen': '#faf6ed',
    '--pillow': '#eae0d0', '--plant-pot': '#e1e3d1', '--door': '#947b5f',
    '--door-fill': '#d6c3a8', '--opening': '#f6efe3', '--window': '#66878a',
    '--window-fill': '#e2ece8', '--measure': '#9b6137', '--compass-south': '#d3b9a4',
    '--shadow': '#4d362315', '--overlay': '#30261e66', '--radius': '6px',
  } },
  { id: 'dark', name: '深色工程', description: '石墨底色 · 青色标注', palette: {
    ...draft, '--surface': '#202934', '--surface-subtle': '#27323f', '--field': '#19222c',
    '--canvas': '#151e28', '--border': '#364353', '--border-strong': '#596c82',
    '--text': '#e1e8f1', '--muted': '#a6b5c8', '--accent': '#75cedf',
    '--accent-hover': '#9cdeea', '--accent-soft': '#283f4b', '--on-accent': '#142c36',
    '--success': '#8ccbab', '--success-soft': '#273d36', '--danger': '#f2a08b',
    '--danger-soft': '#44312e', '--wall': '#a3b2c6', '--grid-dot': '#334354',
    '--grid-line': '#263545', '--floor': '#263442', '--floor-line': '#71849b',
    '--room-color-weight': '5%', '--room-label': '#bfcbda', '--dimension': '#8eb9cc',
    '--object-line': '#9eadc0', '--object-base': '#364758', '--object-color-weight': '30%',
    '--linen': '#697785', '--pillow': '#9da5ae', '--plant-pot': '#5a6c66',
    '--door': '#a3bacd', '--door-fill': '#50677e', '--opening': '#293947',
    '--window': '#8dcbdc', '--window-fill': '#354f60', '--measure': '#e6bb80',
    '--compass-south': '#526d84', '--shadow': '#00000030', '--overlay': '#060e19a6',
    '--drawing-shadow': '#000000', '--radius': '4px',
  } },
] as const

export type ThemeId = typeof themes[number]['id']
export function getTheme(id: unknown) { return themes.find(theme => theme.id === id) ?? themes[0] }
function savedTheme() {
  try { return getTheme(localStorage.getItem(THEME_STORAGE_KEY)) }
  catch { return themes[0] }
}
export function themeStyle(id: ThemeId) { return getTheme(id).palette as CSSProperties }
function applyTheme(id: ThemeId) {
  const theme = getTheme(id)
  document.documentElement.dataset.theme = theme.id
  for (const [key, value] of Object.entries(theme.palette)) document.documentElement.style.setProperty(key, value)
  document.documentElement.style.colorScheme = id === 'dark' ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.palette['--surface'])
}
export function initializeTheme() { applyTheme(savedTheme().id) }

export function useTheme() {
  const [theme, setTheme] = useState(savedTheme)
  const [saveError, setSaveError] = useState(false)
  function changeTheme(id: ThemeId) {
    const next = getTheme(id)
    applyTheme(next.id); setTheme(next)
    try { localStorage.setItem(THEME_STORAGE_KEY, next.id); setSaveError(false) }
    catch { setSaveError(true) }
  }
  return { theme, changeTheme, saveError }
}

/** Keep exported drawings light and self-contained, independent of the UI theme. */
export function prepareSvgExport(svg: SVGSVGElement) {
  for (const element of [svg, ...svg.querySelectorAll('*')]) {
    for (const attr of [...element.attributes]) {
      if (!attr.value.includes('var(')) continue
      element.setAttribute(attr.name, attr.value.replace(/var\((--[\w-]+)\)/g, (_, token: string) =>
        token === '--object-fill' ? element.closest('[data-object-color]')?.getAttribute('data-object-color') ?? '#e8ecf1' : draft[token as keyof typeof draft] ?? 'inherit'))
    }
    // The original model color is already in the fill attribute of each room.
    if (element.classList.contains('room-floor') || element.hasAttribute('data-object-color')) element.removeAttribute('style')
  }
  const [x, y, width, height] = svg.getAttribute('viewBox')!.split(' ')
  const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  for (const [key, value] of Object.entries({ x, y, width, height, fill: '#ffffff', 'data-export-background': 'true' })) background.setAttribute(key, value)
  svg.prepend(background)
}
