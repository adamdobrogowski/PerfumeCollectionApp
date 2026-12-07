import AppIcon from './icons.jsx'
import classes from './Nav.module.css'

function BrandMark() {
  return (
    <span className={classes.brandMark} aria-hidden="true">
      <AppIcon name="flask" size={20} />
    </span>
  )
}

export default BrandMark