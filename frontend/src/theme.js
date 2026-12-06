import { Button, Card, Chip, Modal, Paper, createTheme } from '@mantine/core'

const bronze = [
  '#FBF3EA',
  '#F6E9DC',
  '#EBD3BA',
  '#E0BB98',
  '#D99252',
  '#BD7637',
  '#A66226',
  '#8F4F1C',
  '#733E14',
  '#4F2A0D',
]

const warmGray = [
  '#FAF8F5',
  '#F2EDE6',
  '#E8E1D7',
  '#DFD7CC',
  '#D3C9BC',
  '#C8BEB0',
  '#756C62',
  '#5C5752',
  '#3A3733',
  '#1C1B1A',
]

const obsidian = [
  '#F5F2ED',
  '#DCD6CD',
  '#B8B0A6',
  '#8F877D',
  '#3A3530',
  '#2A2724',
  '#201E1C',
  '#161514',
  '#100F0E',
  '#0B0A0A',
]

const green = [
  '#E5F1EB',
  '#D2EADD',
  '#B4DCC6',
  '#8CC7A9',
  '#64B591',
  '#4B9A78',
  '#3C7C61',
  '#2D5A47',
  '#234839',
  '#18332A',
]

const yellow = [
  '#FDF5DF',
  '#F8E9BE',
  '#F2DB98',
  '#EDCE7F',
  '#E9C46A',
  '#C9A03F',
  '#A98320',
  '#7C5F0F',
  '#6E540E',
  '#4F3C0A',
]

const red = [
  '#FBEAEA',
  '#F5D3D3',
  '#EDB5B5',
  '#E79393',
  '#E68080',
  '#C85A5A',
  '#B94646',
  '#A63A3A',
  '#8A2E2E',
  '#6B2222',
]

const SANS = "'Inter Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
const SERIF = "'Playfair Display Variable', Georgia, 'Times New Roman', serif"

export const theme = createTheme({
  colors: { bronze, gray: warmGray, dark: obsidian, green, yellow, red },
  primaryColor: 'bronze',
  primaryShade: { light: 7, dark: 4 },
  autoContrast: true,
  fontFamily: SANS,
  headings: {
    fontFamily: SERIF,
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '2rem', lineHeight: '1.2', fontWeight: '700' },
      h2: { fontSize: '1.38rem', lineHeight: '1.3', fontWeight: '600' },
    },
  },
  radius: { xs: '4px', sm: '8px', md: '12px', lg: '16px', xl: '24px' },
  defaultRadius: 'sm',
  components: {
    Button: Button.extend({
      styles: { root: { fontWeight: 600 }, label: { overflow: 'visible' } },
    }),
    Paper: Paper.extend({ defaultProps: { radius: 'md', shadow: 'xs' } }),
    Card: Card.extend({ defaultProps: { radius: 'md', shadow: 'xs' } }),
    Chip: Chip.extend({ defaultProps: { variant: 'filled' } }),
    Modal: Modal.extend({
      defaultProps: { radius: 'md', shadow: 'lg' },
      styles: { title: { fontFamily: SERIF, fontWeight: 600, fontSize: '1.25rem' } },
    }),
  },
})

export const cssVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-text': '#1C1B1A',
    '--mantine-color-dimmed': '#5C5752',
    '--mantine-color-default-border': '#DFD7CC',
    '--mantine-color-default-hover': '#F2EDE6',
    '--mantine-shadow-xs': '0 1px 3px rgba(28, 27, 26, 0.06)',
    '--mantine-shadow-sm': '0 3px 10px rgba(28, 27, 26, 0.07)',
    '--mantine-shadow-md': '0 6px 20px rgba(28, 27, 26, 0.08)',
    '--mantine-shadow-lg': '0 16px 40px rgba(28, 27, 26, 0.14)',
    '--app-canvas': '#FAF8F5',
    '--app-subtle': '#F2EDE6',
    '--app-border-strong': '#C8BEB0',
    '--app-input-border': '#8A8177',
  },
  dark: {
    '--mantine-shadow-xs': '0 1px 3px rgba(0, 0, 0, 0.35)',
    '--mantine-shadow-sm': '0 3px 10px rgba(0, 0, 0, 0.4)',
    '--mantine-shadow-md': '0 6px 20px rgba(0, 0, 0, 0.45)',
    '--mantine-shadow-lg': '0 16px 40px rgba(0, 0, 0, 0.65)',
    '--app-canvas': '#161514',
    '--app-subtle': '#2A2724',
    '--app-border-strong': '#524B44',
    '--app-input-border': '#857C72',
  },
})