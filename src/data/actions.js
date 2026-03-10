export const CATEGORIES = {
  Shooting: { color: '#22c55e', bg: '#22c55e18', label: 'Shooting' },
  Dribbling: { color: '#eab308', bg: '#eab30818', label: 'Dribbling' },
  Passing: { color: '#3b82f6', bg: '#3b82f618', label: 'Passing' },
  Defending: { color: '#ef4444', bg: '#ef444418', label: 'Defending' },
}

export const ACTIONS = [
  {
    id: 'shots_on_target',
    category: 'Shooting',
    action: 'Shots on Target',
    notes: '',
    axp: 2.0,
    type: 'counter',
  },
  {
    id: 'goal',
    category: 'Shooting',
    action: 'Goal',
    notes: 'Low driven, Finesse, Power, Chip',
    axp: 5.0,
    type: 'counter',
  },
  {
    id: 'hat_trick_bonus',
    category: 'Shooting',
    action: 'Hat-Trick Bonus',
    notes: '3+ goals',
    axp: 15,
    type: 'auto',
  },
  {
    id: 'successful_dribble',
    category: 'Dribbling',
    action: 'Successful Dribble',
    notes: '',
    axp: 1.5,
    type: 'counter',
  },
  {
    id: 'short_pass',
    category: 'Passing',
    action: 'Short Pass',
    notes: '',
    axp: 1.0,
    type: 'counter',
  },
  {
    id: 'long_pass',
    category: 'Passing',
    action: 'Long Pass',
    notes: '',
    axp: 1.0,
    type: 'counter',
  },
  {
    id: 'key_pass',
    category: 'Passing',
    action: 'Key Pass',
    notes: '',
    axp: 2.0,
    type: 'counter',
  },
  {
    id: 'forward_pass',
    category: 'Passing',
    action: 'Forward Pass',
    notes: '',
    axp: 1.5,
    type: 'counter',
  },
  {
    id: 'through_pass',
    category: 'Passing',
    action: 'Through Pass',
    notes: '',
    axp: 1.5,
    type: 'counter',
  },
  {
    id: 'assist',
    category: 'Passing',
    action: 'Assist',
    notes: 'Highlight',
    axp: 4.0,
    type: 'counter',
  },
  {
    id: 'tackle',
    category: 'Defending',
    action: 'Tackle',
    notes: '',
    axp: 1.5,
    type: 'counter',
  },
  {
    id: 'interception',
    category: 'Defending',
    action: 'Interception',
    notes: '',
    axp: 1.5,
    type: 'counter',
  },
  {
    id: 'clean_sheet',
    category: 'Defending',
    action: 'Clean Sheet',
    notes: '',
    axp: 15,
    type: 'toggle',
  },
  {
    id: 'shot_stopped',
    category: 'Defending',
    action: 'Shot Stopped',
    notes: '',
    axp: 2.0,
    type: 'counter',
  },
]

export function createEmptyActionState() {
  const state = {}
  ACTIONS.forEach((a) => {
    if (a.type === 'counter') state[a.id] = 0
    else if (a.type === 'toggle') state[a.id] = false
    // 'auto' types are computed
  })
  return state
}

// Position-based category multipliers (1.0 = no bonus)
export const POSITION_BONUSES = {
  Goalkeeper: { Shooting: 1.0, Dribbling: 1.0, Passing: 1.0, Defending: 1.5 },
  Defender:   { Shooting: 1.0, Dribbling: 1.0, Passing: 1.0, Defending: 1.3 },
  Winger:     { Shooting: 1.0, Dribbling: 1.3, Passing: 1.0, Defending: 1.0 },
  Pivot:      { Shooting: 1.3, Dribbling: 1.0, Passing: 1.0, Defending: 1.0 },
}

export function calculateTotalAXP(actionState, position) {
  const bonuses = POSITION_BONUSES[position] || null
  let total = 0
  ACTIONS.forEach((a) => {
    const multiplier = bonuses ? (bonuses[a.category] || 1.0) : 1.0
    if (a.type === 'counter') {
      total += (actionState[a.id] || 0) * a.axp * multiplier
    } else if (a.type === 'toggle' && actionState[a.id]) {
      total += a.axp * multiplier
    } else if (a.type === 'auto' && a.id === 'hat_trick_bonus') {
      if ((actionState['goal'] || 0) >= 3) {
        total += a.axp * multiplier
      }
    }
  })
  return Math.round(total * 10) / 10
}

export function calculateRating(axp) {
  if (axp <= 0) return 1.0
  if (axp >= 80) return 10.0
  // Logarithmic curve: rises fast early, flattens toward 10
  const rating = 1 + 9 * (1 - Math.exp(-axp / 28))
  return Math.round(rating * 10) / 10
}

export function ratingClass(rating) {
  if (rating >= 10) return 'perfect'
  if (rating >= 8) return 'elite'
  if (rating >= 6) return 'good'
  return ''
}
