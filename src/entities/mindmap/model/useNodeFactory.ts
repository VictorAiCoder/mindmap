// src/composables/tree/useNodeFactory.ts
import { DEFAULT_COLOR } from '@shared/config/constants'
import { MM_NODE_DEFAULT } from '@shared/config/theme'
import type { MindMapNode } from '@entities/node'
import type { MindMapDocument } from '@entities/mindmap'

/**
 * Опции для createNode — все поля узла, но опциональные.
 * children, если заданы, должны быть уже валидными узлами.
 */
export type CreateNodeOptions = Partial<MindMapNode>

let counter = 0

function generateId(): string {
  const random = Math.random().toString(36).slice(2, 7)
  return `node_${Date.now()}_${++counter}_${random}`
}

/**
 * Создаёт узел со всеми полями, заполненными по умолчанию.
 * Возвращает полноценный MindMapNode — все инварианты соблюдены.
 */
export function createNode(opts: CreateNodeOptions = {}): MindMapNode {
  return {
    id: opts.id ?? generateId(),
    text: opts.text ?? 'Новый узел',
    color: opts.color ?? MM_NODE_DEFAULT,
    children: opts.children ?? [],
    collapsed: opts.collapsed ?? false,
    notes: opts.notes ?? '',
    imageId: opts.imageId ?? null,
    imageWidth: opts.imageWidth ?? null,
    customX: opts.customX ?? null,
    customY: opts.customY ?? null,
    // notesPinned, notesVisible — НЕ задаём, остаются undefined
    ...(opts.notesPinned !== undefined && { notesPinned: opts.notesPinned }),
    ...(opts.notesVisible !== undefined && { notesVisible: opts.notesVisible })
  }
}

export function createDefaultDocument(): MindMapDocument {
  return {
    version: 2,
    root: createDefaultTree(),
    images: [],
  }
}

/**
 * Демо-карта по умолчанию — самодемонстрация фич «MindMap Tool».
 * Структура зеркалирует docs/sample.md: экспорт в markdown даёт тот же файл.
 */
function createDefaultTree(): MindMapNode {
  return createNode({
    text: 'MindMap Tool',
    color: DEFAULT_COLOR, // #5C6BC0 — индиго
    children: [
      createNode({
        text: 'Почему markdown',
        color: '#26A69A',
        children: [
          createNode({
            text: 'LLM-эпоха',
            notes: 'Ответ модели → навигируемая карта',
          }),
          createNode({
            text: 'Git-native',
            notes: 'Diff, review, версионирование',
          }),
          createNode({
            text: 'Обратимость',
            notes: 'export(import(md)) ≈ md',
          }),
        ],
      }),
      createNode({
        text: 'Возможности',
        color: '#FF7043',
        children: [
          createNode({
            text: 'Редактор',
            notes: [
              '- Drag-and-drop дерева',
              '- Undo/redo до 50 шагов',
              '- Pan & zoom, Bezier-кривые',
            ].join('\n'),
          }),
          createNode({
            text: 'Заметки узла',
            color: '#66BB6A',
            notes: [
              '- GFM: таблицы, чек-листы',
              '- Подсветка кода (highlight.js)',
              '',
              '| Фича | Статус |',
              '|------|--------|',
              '| Markdown I/O | готово |',
              '| 6 раскладок | готово |',
              '',
              '```ts',
              'const api = useMindMapApi(rootNode)',
              'api.toggleCollapse(nodeId)',
              '```',
            ].join('\n'),
          }),
          createNode({
            text: 'Встраивание',
            notes: [
              '- Embed-бандл ~190 КБ',
              '- Vue 3 peer dependency',
            ].join('\n'),
          }),
        ],
      }),
      createNode({
        text: 'Стек',
        color: '#AB47BC',
        children: [
          createNode({
            text: 'Core',
            notes: '- Vue 3.5 · TypeScript 5.9',
          }),
          createNode({
            text: 'Инструменты',
            notes: '- Vite 7 · Vitest · FSD',
          }),
        ],
      }),
    ],
  })
}