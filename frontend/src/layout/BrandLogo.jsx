import { Group } from '@mantine/core'
import BrandMark from './BrandMark.jsx'
import classes from './Nav.module.css'

function BrandLogo() {
  return (
    <Group gap={12} wrap="nowrap">
      <BrandMark />
      <span className={classes.brandText}>
        <span className={classes.brandName}>Perfume</span>
        <span className={classes.brandSub}>Collection</span>
      </span>
    </Group>
  )
}

export default BrandLogo