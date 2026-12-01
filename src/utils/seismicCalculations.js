
export function estimateEnergy(magnitude) {
  if (!Number.isFinite(magnitude)) {
    return null
  }

  return 10 ** (1.5 * magnitude + 4.8)
}

export function compareMagnitudes(first, second) {
  if (
    !Number.isFinite(first) ||
    !Number.isFinite(second)
  ) {
    return null
  }

  const difference = Math.abs(first - second)

  return {
    difference,
    amplitudeRatio: 10 ** difference,
    energyRatio: 10 ** (1.5 * difference),
    stronger:
      first === second
        ? 'equal'
        : first > second
          ? 'first'
          : 'second',
  }
}

export function formatEnergy(joules) {
  if (!Number.isFinite(joules) || joules < 0) {
    return 'Unavailable'
  }

  const units = [
    { value: 1e18, label: 'EJ' },
    { value: 1e15, label: 'PJ' },
    { value: 1e12, label: 'TJ' },
    { value: 1e9, label: 'GJ' },
    { value: 1e6, label: 'MJ' },
    { value: 1e3, label: 'kJ' },
    { value: 1, label: 'J' },
  ]

  const unit =
    units.find(unit => joules >= unit.value) ??
    units[units.length - 1]

  return `${(joules / unit.value).toFixed(2)} ${unit.label}`
}
