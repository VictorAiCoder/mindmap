import { ref, watch, onBeforeUnmount, type Ref, type ComputedRef } from 'vue'
import { renderMarkdown } from '../lib/markdown'
import { renderMermaidInHtml } from '../lib/mermaid'

/**
 * Async markdown rendering with race condition protection.
 *
 * Watches `source` ref and re-renders when it changes.
 * When `isDark` is provided, theme flips also trigger a re-render
 * (mermaid diagrams pick up the matching palette).
 * Uses AbortController to cancel stale renders — if source changes
 * before the previous render completes, the old result is discarded.
 *
 * @example
 * const { renderedHtml } = useAsyncMarkdown(notes, isDark)
 */
export function useAsyncMarkdown(
  source: Ref<string>,
  isDark?: Ref<boolean> | ComputedRef<boolean>,
): {
  renderedHtml: Ref<string>
} {
  const renderedHtml = ref('')
  let abortController: AbortController | null = null

  async function render(value: string): Promise<void> {
    // Cancel any in-flight render
    abortController?.abort()
    const controller = new AbortController()
    abortController = controller

    const md = renderMarkdown(value)
    const html = await renderMermaidInHtml(md, { isDark: isDark?.value })

    // Only apply if this render wasn't aborted
    if (!controller.signal.aborted) {
      renderedHtml.value = html
    }
  }

  watch(source, render, { immediate: true })
  if (isDark) watch(isDark, () => render(source.value))

  onBeforeUnmount(() => {
    abortController?.abort()
  })

  return { renderedHtml }
}
