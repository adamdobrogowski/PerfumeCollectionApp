import { useEffect } from 'react'
import { useLocalStorage } from '@mantine/hooks'

export const FONT_SCALES = [
  { value: '100', label: 'Standardowy (100%)' },
  { value: '112', label: 'Duży (112%)' },
  { value: '124', label: 'Bardzo duży (124%)' },
]

const DEFAULT_SCALE = '100'

export function useFontScale() {
  const [stored, setScale] = useLocalStorage({
    key: 'font-scale',
    defaultValue: DEFAULT_SCALE,
    getInitialValueInEffect: false,
  })
  const scale = FONT_SCALES.some((option) => option.value === stored) ? stored : DEFAULT_SCALE

  useEffect(() => {
    document.documentElement.style.fontSize = `${scale}%`
  }, [scale])

  return [scale, setScale]
}