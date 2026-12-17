// Единый источник цветовой схемы mindmap (светлая + тёмная).
// CSS-переменные — рядом в theme.css; JS-токены — здесь.

export const MM_ACCENT = '#27b94b' // enc/embed акцент
export const MM_NODE_DEFAULT = '#5C6BC0' // индиго — дефолт нод и UI primary
export const MM_CONNECTION_FALLBACK = '#999999'
export const MM_WARN = '#F57C00'
export const MM_WARN_HOVER = '#E65100'

// Vuetify-палитры (передаются в createVuetify → theme.themes)
export const MM_LIGHT = {
  dark: false,
  colors: {
    background: '#FFFFFF',
    surface: '#FFFFFF',
    'app-bar': '#FAFAFA',
    primary: '#5C6BC0',
    'on-primary': '#FFFFFF',
    secondary: '#27b94b',
  },
} as const

export const MM_DARK = {
  dark: true,
  colors: {
    background: '#16181A',
    surface: '#1E1E1E',
    'app-bar': '#1E1E1E',
    primary: '#7986CB', // осветлённое индиго: контраст на тёмном
    'on-primary': '#FFFFFF',
    secondary: '#27b94b',
  },
} as const

// Палитры mermaid (рендер диаграмм в заметках)
export const MM_MERMAID = {
  light: {
    primaryColor: '#FFFFFF', primaryTextColor: '#333333',
    primaryBorderColor: '#5C6BC0', lineColor: '#5C6BC0',
    noteBkgColor: '#FFFDE7', noteTextColor: '#333333', noteBorderColor: '#F9A825',
    actorBkg: '#FFFFFF', actorTextColor: '#333333', actorBorder: '#5C6BC0',
    signalColor: '#555555', signalTextColor: '#333333',
  },
  dark: {
    primaryColor: '#141414', primaryTextColor: '#c8c8c8',
    primaryBorderColor: '#27b94b', lineColor: '#27b94b',
    noteBkgColor: '#141414', noteTextColor: '#c8c8c8', noteBorderColor: '#27b94b',
    actorBkg: '#141414', actorTextColor: '#c8c8c8', actorBorder: '#27b94b',
    signalColor: '#c8c8c8', signalTextColor: '#c8c8c8',
  },
} as const