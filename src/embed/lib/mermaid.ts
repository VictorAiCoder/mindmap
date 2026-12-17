/**
 * Mermaid integration for mindmap notes.
 *
 * Provides lazy initialization and post-render replacement of
 * ```mermaid fenced code blocks in HTML output from marked.
 *
 * Usage:
 *   import { renderMermaidInHtml } from '../lib/mermaid'
 *   const html = await renderMermaidInHtml(markedHtml, { isDark })
 */

import { MM_MERMAID } from '@shared/config/theme'

/** Theme keys of the MM_MERMAID palette ('light' | 'dark'). */
type MermaidThemeName = keyof typeof MM_MERMAID

/**
 * Mermaid поддерживает только 'dark' | 'default' (нет 'light'),
 * поэтому светлая палитра строится через themeVariables поверх 'default'.
 */
function toMermaidTheme(theme: MermaidThemeName): 'dark' | 'default' {
  return theme === 'dark' ? 'dark' : 'default'
}

let initializedTheme: MermaidThemeName | null = null

async function ensureMermaid(theme: MermaidThemeName) {
  if (initializedTheme === theme) return
  const mermaid = (await import('mermaid')).default
  mermaid.initialize({
    startOnLoad: false,
    theme: toMermaidTheme(theme),
    securityLevel: 'strict',
    fontFamily: "'JetBrains Mono', monospace",
    themeVariables: {
      ...MM_MERMAID[theme],
      fontSize: '1.5em',
    }
  })
  initializedTheme = theme
}

let idCounter = 0

/**
 * Find ```mermaid code blocks in HTML and replace with rendered SVG.
 *
 * marked outputs: <pre><code class="language-mermaid">...</code></pre>
 * This function replaces each with: <div class="mermaid">SVG</div>
 *
 * @param options.isDark — render diagrams in the dark palette
 *   (default: light)
 */
export async function renderMermaidInHtml(
  html: string,
  options?: { isDark?: boolean },
): Promise<string> {
  // Check if there are any mermaid blocks
  if (!html.includes('language-mermaid')) return html

  const theme: MermaidThemeName = options?.isDark ? 'dark' : 'light'
  await ensureMermaid(theme)
  const mermaid = (await import('mermaid')).default

  // Regex matches <pre><code class="language-mermaid">content</code></pre>
  // Uses [^] instead of . to match newlines
  const blockRegex = /<pre><code class="language-mermaid">([^]*)<\/code><\/pre>/g

  const replacements: Array<{ original: string; replacement: string }> = []
  let match: RegExpExecArray | null

  while ((match = blockRegex.exec(html)) !== null) {
    const original = match[0]
    const code = match[1]
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim()

    const id = `mermaid-${++idCounter}`
    try {
      const { svg } = await mermaid.render(id, code)
      // Strip inline max-width from SVG — let CSS control sizing
      const cleanedSvg = svg.replace(/style="([^"]*?)max-width:\s*\d+px;?([^"]*?)"/g, 'style="$1$2"').replace(/style="\s*"/g, '')
      replacements.push({
        original,
        replacement: `<div class="mermaid">${cleanedSvg}</div>`
      })
    } catch {
      // Keep original code block on render error
    }
  }

  let result = html
  for (const { original, replacement } of replacements) {
    result = result.replace(original, replacement)
  }
  return result
}
