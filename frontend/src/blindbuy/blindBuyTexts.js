const LEVEL_VIEWS = {
  0: { color: 'green', title: 'Małe ryzyko', message: 'Te perfumy pasują do tego, co lubisz.' },
  1: { color: 'yellow', title: 'Umiarkowane ryzyko', message: 'Te perfumy częściowo odbiegają od tego, co lubisz.' },
  2: { color: 'red', title: 'Duże ryzyko', message: 'Te perfumy wyraźnie odbiegają od tego, co lubisz.' },
}

const CONFIDENCE_NOTES = {
  high: 'wysoka (masz co najmniej 3 Lubianych w tej podrodzinie)',
  medium: 'średnia (oceniamy na podstawie Lubianych z całej rodziny zapachowej, bo w tej podrodzinie masz ich za mało)',
  low: 'niska (w tej grupie masz mniej niż 3 Lubianych)',
}

export function formatPerfume(perfume) {
  return `${perfume.brand.name} ${perfume.name}`
}

export function getBlindBuyView(check) {
  switch (check.state) {
    case 'already_liked':
      return { color: 'bronze', title: 'Już lubiane', message: 'Te perfumy należą już do Twoich Lubianych.' }
    case 'very_close_other_family':
      return {
        color: 'green',
        title: 'Małe ryzyko',
        message: `Bardzo podobne do perfum, które lubisz: ${formatPerfume(check.nearestLiked)}.`,
      }
    case 'unknown':
      return {
        color: 'red',
        title: 'Duże ryzyko',
        message: `Nie znamy jeszcze Twojego gustu w rodzinie zapachowej: ${check.family.name}, dlatego zakup może być ryzykowny.`,
      }
    default:
      return LEVEL_VIEWS[check.level] ?? { color: 'gray', title: 'Brak oceny', message: 'Nie udało się ocenić ryzyka.' }
  }
}

const GENDER_NOTES = {
  women: { adjective: 'kobiece', genitive: 'kobiecych' },
  men: { adjective: 'męskie', genitive: 'męskich' },
}

function accordLabel(accord) {
  return accord.namePl ?? accord.name
}

export function getReasonLines(reasons) {
  if (!reasons) {
    return []
  }
  const lines = []
  const { known, unfamiliar } = reasons.accords

  if (known.length > 0) {
    const list = known.map((accord) => `${accordLabel(accord)} (${accord.likedCount})`).join(', ')
    lines.push({
      key: 'known-accords',
      tone: 'good',
      text: `Wyraźne akordy, które lubisz (w ilu Twoich Lubianych występują): ${list}.`,
    })
  }
  if (unfamiliar.length > 0) {
    const list = unfamiliar.map(accordLabel).join(', ')
    lines.push({
      key: 'unfamiliar-accords',
      tone: 'warn',
      text: `Akordy nowe dla Ciebie (nie ma ich w żadnych Twoich Lubianych): ${list}.`,
    })
  }
  if (reasons.gender) {
    const { candidateGender, sameGenderCount, likedTotal } = reasons.gender
    const note = GENDER_NOTES[candidateGender]
    if (note) {
      lines.push({
        key: 'gender',
        tone: 'warn',
        text: `To perfumy ${note.adjective}, a wśród Twoich Lubianych ${note.genitive} jest ${sameGenderCount} z ${likedTotal}.`,
      })
    }
  }
  return lines
}

export function getConfidenceNote(confidence) {
  return CONFIDENCE_NOTES[confidence] ?? null
}