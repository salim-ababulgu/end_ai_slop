/**
 * In-page evidence collector for slop_study.
 *
 * This function is serialized by Playwright and runs inside the inspected
 * page. It must be self-contained (no imports, no outer closures) and must
 * return only JSON-serializable values. It observes; it does not judge.
 */
export function collectFacts() {
  const MAX_ELEMENTS = 1600
  const MAX_SAMPLES = 30
  const MAX_VARS = 260
  const MAX_MEDIA = 60
  const out = {
    page: {},
    typography: { samples: [], families: [], fontFaces: [] },
    color: { text: [], background: [], border: [], variables: [] },
    layout: {},
    imagery: {},
    forms: {},
    interaction: {},
    a11y: {},
    motion: {},
    assets: {},
    meta: {},
  }

  const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
  const textOf = (element) => clean(element.innerText || element.textContent).slice(0, 140)
  const round = (value) => Math.round(value * 100) / 100
  const selectorOf = (element) => {
    if (!(element instanceof Element)) return ''
    if (element.id) return `#${element.id}`
    const parts = []
    let node = element
    let depth = 0
    while (node && node.nodeType === 1 && depth < 3) {
      let part = node.tagName.toLowerCase()
      const className = typeof node.className === 'string' ? node.className.trim().split(/\s+/).filter(Boolean)[0] : ''
      if (className) part += `.${className.replace(/[^a-zA-Z0-9_-]/g, '')}`
      const parent = node.parentElement
      if (parent) {
        const siblings = Array.from(parent.children).filter((child) => child.tagName === node.tagName)
        if (siblings.length > 1) part += `:nth-of-type(${siblings.indexOf(node) + 1})`
      }
      parts.unshift(part)
      node = parent
      depth += 1
    }
    return parts.join(' > ')
  }
  const box = (element) => {
    const rect = element.getBoundingClientRect()
    return { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) }
  }
  const isVisible = (element) => {
    if (!(element instanceof Element)) return false
    const style = getComputedStyle(element)
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false
    const rect = element.getBoundingClientRect()
    return rect.width > 1 && rect.height > 1
  }
  const parseColor = (value) => {
    const match = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.%]+))?\s*\)/i.exec(value || '')
    if (!match) return null
    const alpha = match[4] === undefined ? 1 : match[4].endsWith('%') ? Number(match[4].slice(0, -1)) / 100 : Number(match[4])
    return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]), a: Number.isFinite(alpha) ? alpha : 1 }
  }
  const luminance = ({ r, g, b }) => {
    const channel = (value) => {
      const normalized = value / 255
      return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
  }
  const blend = (top, bottom) => ({
    r: Math.round(top.r * top.a + bottom.r * (1 - top.a)),
    g: Math.round(top.g * top.a + bottom.g * (1 - top.a)),
    b: Math.round(top.b * top.a + bottom.b * (1 - top.a)),
    a: 1,
  })
  const backgroundOf = (element) => {
    let node = element
    let accumulated = null
    let uncertain = false
    while (node && node.nodeType === 1) {
      const style = getComputedStyle(node)
      if (style.backgroundImage && style.backgroundImage !== 'none') uncertain = true
      const color = parseColor(style.backgroundColor)
      if (color && color.a > 0.01) {
        accumulated = accumulated === null ? color : blend(accumulated, color)
        if (color.a >= 0.999) break
      }
      node = node.parentElement
    }
    if (accumulated === null) accumulated = { r: 255, g: 255, b: 255, a: 1 }
    return { color: accumulated, uncertain }
  }
  const contrastOf = (foreground, background) => {
    const first = luminance(foreground)
    const second = luminance(background)
    const ratio = (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
    return Math.round(ratio * 100) / 100
  }
  const topCounts = (map, limit) => Array.from(map.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, limit)
    .map(([value, count]) => ({ value, count }))

  const all = Array.from(document.querySelectorAll('body *')).slice(0, MAX_ELEMENTS)
  const visible = all.filter(isVisible)

  out.page = {
    url: location.href,
    title: document.title,
    lang: document.documentElement.lang || '',
    viewport: { width: window.innerWidth, height: window.innerHeight },
    document: {
      scrollWidth: document.documentElement.scrollWidth,
      scrollHeight: document.documentElement.scrollHeight,
      bodyWidth: document.body ? document.body.getBoundingClientRect().width : 0,
    },
    counts: {
      elements: document.querySelectorAll('*').length,
      visibleSampled: visible.length,
      links: document.querySelectorAll('a[href]').length,
      buttons: document.querySelectorAll('button, [role="button"]').length,
      images: document.querySelectorAll('img').length,
      forms: document.querySelectorAll('form').length,
      sections: document.querySelectorAll('section').length,
      navs: document.querySelectorAll('nav').length,
      iframes: document.querySelectorAll('iframe').length,
      canvases: document.querySelectorAll('canvas').length,
      svgs: document.querySelectorAll('svg').length,
    },
    wordCount: clean(document.body ? document.body.innerText : '').split(/\s+/).filter(Boolean).length,
  }

  // Typography: one sample per distinct style signature, with role examples.
  const samples = []
  const seenTypography = new Set()
  const roles = [
    ['display', 'h1'], ['heading', 'h2'], ['subheading', 'h3'], ['body', 'p'],
    ['link', 'a'], ['button', 'button'], ['label', 'label'], ['input', 'input'], ['nav', 'nav a'],
  ]
  for (const [role, selector] of roles) {
    const elements = Array.from(document.querySelectorAll(selector)).filter(isVisible).slice(0, 6)
    for (const element of elements) {
      const style = getComputedStyle(element)
      const family = style.fontFamily
      const signature = [role, family, style.fontSize, style.fontWeight, style.lineHeight, style.letterSpacing].join('|')
      if (seenTypography.has(signature)) continue
      seenTypography.add(signature)
      const background = backgroundOf(element)
      const foreground = parseColor(style.color)
      samples.push({
        role,
        selector: selectorOf(element),
        text: textOf(element).slice(0, 80),
        family,
        size: round(Number.parseFloat(style.fontSize)),
        weight: style.fontWeight,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        transform: style.textTransform,
        decoration: style.textDecorationLine,
        color: style.color,
        background: background.color,
        backgroundUncertain: background.uncertain,
        contrast: foreground ? contrastOf(foreground, background.color) : null,
        box: box(element),
      })
      if (samples.length >= MAX_SAMPLES) break
    }
    if (samples.length >= MAX_SAMPLES) break
  }
  out.typography.samples = samples

  const familyCounts = new Map()
  const colorCounts = new Map()
  const backgroundCounts = new Map()
  const borderCounts = new Map()
  for (const element of visible) {
    const style = getComputedStyle(element)
    familyCounts.set(style.fontFamily, (familyCounts.get(style.fontFamily) || 0) + 1)
    const color = parseColor(style.color)
    if (color && color.a > 0.01) colorCounts.set(`${color.r},${color.g},${color.b}`, (colorCounts.get(`${color.r},${color.g},${color.b}`) || 0) + 1)
    const background = parseColor(style.backgroundColor)
    if (background && background.a > 0.01 && element.getBoundingClientRect().width * element.getBoundingClientRect().height > 300) {
      backgroundCounts.set(`${background.r},${background.g},${background.b}`, (backgroundCounts.get(`${background.r},${background.g},${background.b}`) || 0) + 1)
    }
    if (Number.parseFloat(style.borderTopWidth) > 0) {
      const border = parseColor(style.borderTopColor)
      if (border && border.a > 0.01) borderCounts.set(`${border.r},${border.g},${border.b}`, (borderCounts.get(`${border.r},${border.g},${border.b}`) || 0) + 1)
    }
  }
  out.typography.families = topCounts(familyCounts, 12)
  out.color.text = topCounts(colorCounts, 12)
  out.color.background = topCounts(backgroundCounts, 12)
  out.color.border = topCounts(borderCounts, 12)
  try {
    out.typography.fontFaces = Array.from(document.fonts || []).slice(0, 30).map((face) => ({
      family: face.family, weight: face.weight, style: face.style, status: face.status,
    }))
  } catch { /* document.fonts is optional in older engines */ }

  // CSS custom properties, media queries and keyframes, read defensively.
  const variables = []
  const media = new Set()
  const keyframes = new Set()
  const cssTextParts = []
  const visitRules = (rules, depth) => {
    if (!rules || depth > 4) return
    for (const rule of Array.from(rules).slice(0, 2000)) {
      if (rule.style) {
        for (const property of Array.from(rule.style)) {
          if (!property.startsWith('--')) continue
          if (!/color|font|space|gap|radius|shadow|size|width|height|ease|duration|tracking|leading|accent/i.test(property)) continue
          if (variables.length >= MAX_VARS) continue
          const value = rule.style.getPropertyValue(property).trim()
          if (value) variables.push({ name: property, value, selector: rule.selectorText ? rule.selectorText.slice(0, 100) : '' })
        }
        if (rule.cssText) cssTextParts.push(rule.cssText)
      }
      if (rule.cssRules) {
        if (rule.conditionText && media.size < MAX_MEDIA) media.add(rule.conditionText.slice(0, 160))
        if (rule.name && /keyframes/i.test(rule.constructor.name)) keyframes.add(rule.name)
        visitRules(rule.cssRules, depth + 1)
      }
    }
  }
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      if (sheet.cssRules) visitRules(sheet.cssRules, 0)
    } catch {
      // Cross-origin stylesheets are intentionally unreadable.
    }
  }
  out.color.variables = variables.slice(0, MAX_VARS)
  out.motion.mediaQueries = Array.from(media).slice(0, MAX_MEDIA)
  out.motion.keyframes = Array.from(keyframes).slice(0, 40)

  // Layout fingerprints.
  const grid = []
  const flex = []
  const radii = new Map()
  const shadows = new Map()
  const paddings = new Map()
  const maxWidths = new Map()
  let gridCount = 0
  let flexCount = 0
  let containerQueryCount = 0
  for (const element of visible) {
    const style = getComputedStyle(element)
    if (style.display === 'grid' || style.display === 'inline-grid') {
      gridCount += 1
      if (grid.length < 10) grid.push({ selector: selectorOf(element), columns: style.gridTemplateColumns, gap: style.gap, box: box(element) })
    }
    if (style.display === 'flex' || style.display === 'inline-flex') {
      flexCount += 1
      if (flex.length < 10) flex.push({ selector: selectorOf(element), direction: style.flexDirection, wrap: style.flexWrap, gap: style.gap })
    }
    if (style.containerType && style.containerType !== 'normal') containerQueryCount += 1
    if (style.borderRadius && style.borderRadius !== '0px') radii.set(style.borderRadius, (radii.get(style.borderRadius) || 0) + 1)
    if (style.boxShadow && style.boxShadow !== 'none') shadows.set(style.boxShadow.slice(0, 120), (shadows.get(style.boxShadow.slice(0, 120)) || 0) + 1)
    if (style.maxWidth && style.maxWidth !== 'none') maxWidths.set(style.maxWidth, (maxWidths.get(style.maxWidth) || 0) + 1)
    if (['SECTION', 'HEADER', 'FOOTER', 'MAIN'].includes(element.tagName)) paddings.set(style.paddingTop, (paddings.get(style.paddingTop) || 0) + 1)
  }
  const overflow = []
  for (const element of visible) {
    const rect = element.getBoundingClientRect()
    if ((rect.right > window.innerWidth + 2 || rect.left < -2) && overflow.length < 10) {
      overflow.push({ selector: selectorOf(element), box: box(element), text: textOf(element).slice(0, 60) })
    }
  }
  out.layout = {
    gridCount,
    flexCount,
    containerQueryCount,
    gridSamples: grid,
    flexSamples: flex,
    radii: topCounts(radii, 10),
    shadows: topCounts(shadows, 8),
    sectionPaddingTop: topCounts(paddings, 10),
    maxWidths: topCounts(maxWidths, 10),
    horizontalOverflowPixels: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    overflowElements: overflow,
    breakpoints: out.motion.mediaQueries.filter((query) => /width/i.test(query)).slice(0, 30),
  }

  // Imagery and media.
  const images = Array.from(document.querySelectorAll('img')).slice(0, 80)
  out.imagery = {
    images: images.map((image) => ({
      selector: selectorOf(image),
      alt: image.getAttribute('alt'),
      src: (image.currentSrc || image.src || '').slice(0, 200),
      hasSrcset: Boolean(image.getAttribute('srcset')),
      loading: image.getAttribute('loading') || '',
      natural: { width: image.naturalWidth, height: image.naturalHeight },
      box: box(image),
    })),
    missingAlt: images.filter((image) => !image.hasAttribute('alt')).length,
    emptyAlt: images.filter((image) => image.hasAttribute('alt') && image.getAttribute('alt') === '').length,
    backgroundImages: visible.filter((element) => getComputedStyle(element).backgroundImage !== 'none').length,
    inlineSvg: document.querySelectorAll('svg').length,
    videos: document.querySelectorAll('video').length,
    iframes: document.querySelectorAll('iframe').length,
  }

  // Forms and labeling.
  const fields = Array.from(document.querySelectorAll('input, select, textarea')).slice(0, 80)
  const describeField = (field) => {
    const id = field.id
    const label = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : null
    const wrapping = field.closest('label')
    const labelledBy = field.getAttribute('aria-labelledby')
    const hasLabel = Boolean(label || wrapping || field.getAttribute('aria-label') || (labelledBy && document.getElementById(labelledBy.split(/\s+/)[0])))
    return {
      selector: selectorOf(field),
      type: field.getAttribute('type') || field.tagName.toLowerCase(),
      name: field.getAttribute('name') || '',
      labelled: hasLabel,
      placeholder: field.getAttribute('placeholder') || '',
      autocomplete: field.getAttribute('autocomplete') || '',
      required: field.hasAttribute('required') || field.getAttribute('aria-required') === 'true',
      box: box(field),
    }
  }
  const describedFields = fields.map(describeField)
  out.forms = {
    fields: describedFields,
    fieldCount: describedFields.length,
    unlabeled: describedFields.filter((field) => !field.labelled).slice(0, 12),
    placeholderOnly: describedFields.filter((field) => !field.labelled && field.placeholder).slice(0, 12),
    forms: document.querySelectorAll('form').length,
  }

  // Interaction inventory.
  const interactive = Array.from(document.querySelectorAll('a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [tabindex]'))
    .filter(isVisible)
  const smallTargets = interactive
    .map((element) => ({ selector: selectorOf(element), text: textOf(element).slice(0, 60), tag: element.tagName.toLowerCase(), box: box(element) }))
    .filter((item) => (item.box.w < 24 || item.box.h < 24) && item.tag !== 'a')
    .slice(0, 20)
  out.interaction = {
    interactiveCount: interactive.length,
    inventory: interactive.slice(0, 50).map((element) => ({
      tag: element.tagName.toLowerCase(),
      role: element.getAttribute('role') || '',
      type: element.getAttribute('type') || '',
      text: textOf(element).slice(0, 80),
      accessibleName: clean(element.getAttribute('aria-label') || element.getAttribute('title') || '').slice(0, 80),
      selector: selectorOf(element),
      disabled: element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true',
      expanded: element.getAttribute('aria-expanded'),
      inForm: Boolean(element.closest('form')),
      href: element.getAttribute('href') || '',
    })),
    smallTargets,
    disabledCount: document.querySelectorAll(':disabled, [aria-disabled="true"]').length,
    detailsCount: document.querySelectorAll('details').length,
    dialogsCount: document.querySelectorAll('dialog, [role="dialog"]').length,
    navItems: Array.from(document.querySelectorAll('nav a, nav button')).filter(isVisible).slice(0, 12).map(textOf),
    shadowHosts: all.filter((element) => element.shadowRoot).length,
    shadowRoots: all.filter((element) => element.shadowRoot).length,
    iframes: document.querySelectorAll('iframe').length,
    canvases: document.querySelectorAll('canvas').length,
  }

  // Accessibility observations that do not require axe.
  const ids = new Map()
  for (const element of all) {
    if (!element.id) continue
    ids.set(element.id, (ids.get(element.id) || 0) + 1)
  }
  const duplicateIds = Array.from(ids.entries()).filter(([, count]) => count > 1).slice(0, 10).map(([id, count]) => ({ id, count }))
  const accessibleName = (element) => clean(
    element.getAttribute('aria-label')
    || (element.getAttribute('aria-labelledby') ? (document.getElementById(element.getAttribute('aria-labelledby').split(/\s+/)[0]) || {}).textContent : '')
    || element.getAttribute('title')
    || element.innerText
    || element.getAttribute('alt')
    || '',
  )
  const emptyInteractive = Array.from(document.querySelectorAll('a[href], button, [role="button"], [role="link"]'))
    .filter(isVisible)
    .filter((element) => accessibleName(element) === '')
    .slice(0, 12)
    .map((element) => selectorOf(element))
  const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter(isVisible).map((heading) => ({
    level: Number(heading.tagName.slice(1)), text: textOf(heading).slice(0, 100), selector: selectorOf(heading),
  }))
  let skippedLevels = 0
  for (let index = 1; index < headings.length; index += 1) {
    if (headings[index].level - headings[index - 1].level > 1) skippedLevels += 1
  }
  const focusables = Array.from(document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(isVisible)
  const focusProbe = []
  for (const element of focusables.slice(0, 6)) {
    const before = getComputedStyle(element)
    const beforeSignature = `${before.outlineStyle}|${before.outlineWidth}|${before.outlineColor}|${before.boxShadow}`
    element.focus({ preventScroll: true })
    const after = getComputedStyle(element)
    const afterSignature = `${after.outlineStyle}|${after.outlineWidth}|${after.outlineColor}|${after.boxShadow}`
    focusProbe.push({
      selector: selectorOf(element),
      visibleChange: beforeSignature !== afterSignature,
      outline: `${after.outlineStyle} ${after.outlineWidth} ${after.outlineColor}`,
      boxShadow: after.boxShadow,
    })
    element.blur()
  }
  const skipLink = Array.from(document.querySelectorAll('a[href^="#"]')).filter(isVisible).slice(0, 5).map((link) => textOf(link)).find((text) => /skip|aller|passer/i.test(text)) || ''
  const cssText = cssTextParts.join('\n')
  out.a11y = {
    lang: document.documentElement.lang || '',
    title: document.title,
    h1Count: headings.filter((heading) => heading.level === 1).length,
    headings: headings.slice(0, 40),
    skippedLevels,
    landmarks: {
      header: document.querySelectorAll('header').length,
      nav: document.querySelectorAll('nav').length,
      main: document.querySelectorAll('main, [role="main"]').length,
      footer: document.querySelectorAll('footer').length,
      aside: document.querySelectorAll('aside').length,
    },
    duplicateIds,
    emptyInteractive,
    missingAlt: out.imagery.missingAlt,
    iframesWithoutTitle: Array.from(document.querySelectorAll('iframe')).filter((frame) => !frame.getAttribute('title')).length,
    ariaHiddenFocusable: Array.from(document.querySelectorAll('[aria-hidden="true"]')).filter((element) => element.querySelector('a[href], button, input, select, textarea')).length,
    positiveTabindex: Array.from(document.querySelectorAll('[tabindex]')).filter((element) => Number(element.getAttribute('tabindex')) > 0).map(selectorOf).slice(0, 10),
    focusProbe,
    skipLink,
    reducedMotionCss: /prefers-reduced-motion/i.test(cssText),
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    darkModeCss: /prefers-color-scheme/i.test(cssText),
    prefersDark: window.matchMedia('(prefers-color-scheme: dark)').matches,
    forcedColors: window.matchMedia('(forced-colors: active)').matches,
  }

  // Motion inventory.
  const animated = []
  for (const element of visible.slice(0, 500)) {
    const style = getComputedStyle(element)
    if (style.animationName && style.animationName !== 'none') {
      animated.push({ selector: selectorOf(element), animation: style.animationName, duration: style.animationDuration, delay: style.animationDelay })
    } else if (style.transitionDuration && !/^0s?$/.test(style.transitionDuration.trim())) {
      animated.push({ selector: selectorOf(element), transition: style.transitionProperty, duration: style.transitionDuration, easing: style.transitionTimingFunction })
    }
    if (animated.length >= 12) break
  }
  out.motion.animatedElements = animated

  // Delivery and performance signals.
  const resources = performance.getEntriesByType ? performance.getEntriesByType('resource') : []
  const byType = {}
  let transfer = 0
  for (const resource of resources.slice(0, 400)) {
    const type = resource.initiatorType || 'other'
    const size = Number(resource.transferSize) || 0
    byType[type] = (byType[type] || 0) + size
    transfer += size
  }
  const navigation = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : undefined
  out.assets = {
    resourceCount: resources.length,
    transferBytes: transfer,
    byType,
    scripts: document.querySelectorAll('script[src]').length,
    blockingScripts: Array.from(document.querySelectorAll('script[src]')).filter((script) => !script.defer && !script.async).length,
    stylesheets: document.querySelectorAll('link[rel="stylesheet"]').length,
    domContentLoadedMs: navigation ? Math.round(navigation.domContentLoadedEventEnd) : null,
    loadMs: navigation ? Math.round(navigation.loadEventEnd) : null,
  }

  // Metadata and framework hints.
  const meta = {}
  for (const tag of Array.from(document.querySelectorAll('meta[name], meta[property]')).slice(0, 40)) {
    const key = tag.getAttribute('name') || tag.getAttribute('property')
    if (key) meta[key] = (tag.getAttribute('content') || '').slice(0, 300)
  }
  out.meta = {
    description: meta.description || '',
    viewport: meta.viewport || '',
    canonical: (document.querySelector('link[rel="canonical"]') || {}).href || '',
    og: { title: meta['og:title'] || '', description: meta['og:description'] || '', image: meta['og:image'] || '' },
    meta,
    frameworkHints: {
      next: Boolean(window.__NEXT_DATA__),
      nuxt: Boolean(window.__NUXT__),
      reactRoot: Boolean(document.querySelector('[data-reactroot], #root, #__next')),
      vue: Boolean(window.Vue),
      svelte: Boolean(document.querySelector('[data-svelte-h]')),
      webComponents: document.querySelectorAll(':not(:defined)').length > 0,
    },
  }

  return out
}
