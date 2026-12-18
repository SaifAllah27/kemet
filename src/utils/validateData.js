export function validateData({regions, destinations, attractions, packages, pricing}) {
  function requireValue(condition, field) {
    if (!condition) throw new Error('Invalid ' + field)
  }
  function keys(rows, key = 'id') {
    const values = new Set()
    for (const row of rows) {
      const value = row[key]
      requireValue(typeof value === 'string' && /^[a-z0-9-]+$/.test(value) && !values.has(value), key)
      values.add(value)
    }
    return values
  }
  const regionIds = keys(regions)
  const destinationIds = keys(destinations)
  const attractionIds = keys(attractions)
  const priceIds = keys(pricing.rules)
  keys(packages)
  keys(packages, 'slug')
  keys(destinations, 'slug')
  for (const item of [...regions, ...destinations, ...attractions, ...packages]) {
    requireValue(typeof item.name === 'string' && item.name.trim(), 'name')
  }
  for (const place of destinations) {
    requireValue(regionIds.has(place.regionId) && Array.isArray(place.tags), 'destination')
  }
  for (const item of attractions) {
    requireValue(destinationIds.has(item.destinationId), 'destinationId')
    if (item.priceRuleId !== null) requireValue(priceIds.has(item.priceRuleId), 'priceRuleId')
  }
  for (const trip of packages) {
    const ids = trip.attractionIds
    requireValue(Array.isArray(ids) && ids.length && new Set(ids).size === ids.length &&
      ids.every(id => attractionIds.has(id)) && Number.isInteger(trip.days) && trip.days > 0, 'package')
  }
  requireValue(pricing.currency === 'EGP' && pricing.illustrative === true, 'pricing')
  for (const rule of pricing.rules) {
    requireValue(Number.isFinite(rule.amount) && rule.amount >= 0 &&
      ['person','shared','room-night'].includes(rule.unit) && rule.source?.trim(), 'rule')
  }
}
