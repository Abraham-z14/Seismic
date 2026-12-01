
const DAY_MS = 24 * 60 * 60 * 1000

export function analyzeActivity(
  earthquakes,
  referenceTime = Date.now()
) {
  const end = new Date(referenceTime)

  end.setUTCHours(0, 0, 0, 0)

  const endTime = end.getTime()
  const startTime = endTime - 14 * DAY_MS
  const recentStart = endTime - 7 * DAY_MS

  const days = Array.from({ length: 14 }, (_, index) => ({
    date: new Date(startTime + index * DAY_MS)
      .toISOString()
      .slice(0, 10),
    count: 0,
    maxMagnitude: null,
  }))

  const distribution = {
    below2: 0,
    magnitude2to4: 0,
    magnitude4to6: 0,
    magnitude6plus: 0,
    unknown: 0,
  }

  let recentCount = 0
  let previousCount = 0
  let strongest = null

  for (const earthquake of earthquakes) {
    const properties = earthquake.properties ?? {}
    const time = properties.time
    const magnitude = properties.mag

    if (properties.type !== 'earthquake') {
      continue
    }

    if (
      !Number.isFinite(time) ||
      time < startTime ||
      time >= endTime
    ) {
      continue
    }

    const dayIndex = Math.floor(
      (time - startTime) / DAY_MS
    )

    const day = days[dayIndex]

    day.count += 1

    if (
      Number.isFinite(magnitude) &&
      (
        day.maxMagnitude === null ||
        magnitude > day.maxMagnitude
      )
    ) {
      day.maxMagnitude = magnitude
    }

    if (time < recentStart) {
      previousCount += 1
      continue
    }

    recentCount += 1

    if (!Number.isFinite(magnitude)) {
      distribution.unknown += 1
      continue
    }

    if (
      !strongest ||
      magnitude > strongest.properties.mag
    ) {
      strongest = earthquake
    }

    if (magnitude < 2) {
      distribution.below2 += 1
    } else if (magnitude < 4) {
      distribution.magnitude2to4 += 1
    } else if (magnitude < 6) {
      distribution.magnitude4to6 += 1
    } else {
      distribution.magnitude6plus += 1
    }
  }

  const percentageChange = previousCount > 0
    ? (
        (recentCount - previousCount) /
        previousCount
      ) * 100
    : null

  const trend =
    recentCount > previousCount
      ? 'higher'
      : recentCount < previousCount
        ? 'lower'
        : 'unchanged'

  return {
    days,
    recentCount,
    previousCount,
    dailyAverage: recentCount / 7,
    percentageChange,
    trend,
    distribution,
    strongest,
    startTime,
    recentStart,
    endTime,
  }
}
