import { Box } from '@mantine/core'
import { getFamilyColors } from './familyColors.js'

function PerfumeCover({ familyId, width = 64, height = 80 }) {
  const { background, ink } = getFamilyColors(familyId)
  const bottleWidth = Math.round(width * 0.6)

  return (
    <Box
      aria-hidden="true"
      style={{
        width,
        height,
        flexShrink: 0,
        borderRadius: width >= 100 ? 16 : 10,
        background,
        border: '1px solid rgba(0, 0, 0, 0.08)',
        display: 'grid',
        placeItems: 'center',
      }}
    >
      <svg width={bottleWidth} height={Math.round(bottleWidth * 1.25)} viewBox="0 0 48 60" fill="none">
        <rect x="17" y="4" width="14" height="8" rx="2" fill="#2C2A28" />
        <rect x="20" y="12" width="8" height="5" fill="#A8A29E" />
        <rect x="8" y="17" width="32" height="39" rx="6" fill={ink} fillOpacity="0.18" stroke={ink} strokeWidth="2" />
        <rect x="10" y="29" width="28" height="25" rx="4" fill={ink} fillOpacity="0.45" />
        <rect x="14" y="25" width="20" height="12" rx="2" fill="#FFFFFF" fillOpacity="0.9" />
        <line x1="17" y1="29.5" x2="31" y2="29.5" stroke="#1C1B1A" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="19" y1="33" x2="29" y2="33" stroke="#5C5752" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </Box>
  )
}

export default PerfumeCover