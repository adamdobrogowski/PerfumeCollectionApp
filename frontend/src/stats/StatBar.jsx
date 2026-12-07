import classes from './StatBar.module.css'

function StatBar({ value, color }) {
  return (
    <div className={classes.track} aria-hidden="true">
      <div className={classes.fill} style={{ width: `${Math.max(value, 0.02) * 100}%`, background: color }} />
    </div>
  )
}

export default StatBar