# MindMap Tool
## Почему markdown
### LLM-эпоха
- Ответ модели → навигируемая карта
### Git-native
- Diff, review, версионирование
### Обратимость
- export(import(md)) ≈ md
## Возможности
### Редактор
- Drag-and-drop дерева
- Undo/redo до 50 шагов
- Pan & zoom, Bezier-кривые
### Заметки узла
- GFM: таблицы, чек-листы
- Подсветка кода (highlight.js)

| Фича | Статус |
|------|--------|
| Markdown I/O | готово |
| 6 раскладок | готово |

```ts
const api = useMindMapApi(rootNode)
api.toggleCollapse(nodeId)
```

### Встраивание
- Embed-бандл ~190 КБ
- Vue 3 peer dependency
## Стек
### Core
- Vue 3.5 · TypeScript 5.9
### Инструменты
- Vite 7 · Vitest · FSD
