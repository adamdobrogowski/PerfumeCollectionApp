import { useState } from 'react'
import { Button } from '@mantine/core'
import ReportModal from './ReportModal.jsx'

function ReportButton({ targetType, targetId, size = 'xs' }) {
  const [opened, setOpened] = useState(false)

  return (
    <>
      <Button variant="default" size={size} onClick={() => setOpened(true)}>
        Zgłoś
      </Button>
      {opened && <ReportModal targetType={targetType} targetId={targetId} onClose={() => setOpened(false)} />}
    </>
  )
}

export default ReportButton