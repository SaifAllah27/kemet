import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validateData } from '../src/utils/validateData.js'

const data = Object.fromEntries(['regions','destinations','attractions','packages','pricing']
  .map(key => [key, JSON.parse(readFileSync('src/data/' + key + '.json', 'utf8'))]))

test('local records', () => {
  assert.equal(data.regions.length, 9)
  validateData(data)
})

const fixture = {
  ...data,
  attractions: [{ id:'a', name:'A', destinationId:'siwa', priceRuleId:'r' }],
  packages: [{ id:'p', name:'P', slug:'p', days:1, attractionIds:['a'] }],
  pricing: { ...data.pricing, rules:[{ id:'r', amount:1, unit:'person', source:'test' }] }
}
test('linked records', () => validateData(fixture))
for (const [name, change] of Object.entries({
  duplicate: d => d.regions.push(d.regions[0]),
  region: d => d.destinations[0].regionId = 'unknown',
  price: d => d.pricing.rules[0].amount = -1,
  reference: d => d.attractions[0].priceRuleId = 'missing',
  package: d => d.packages[0].attractionIds = ['unknown']
})) {
  test('reject ' + name, () => {
    const copy = structuredClone(fixture)
    change(copy)
    assert.throws(() => validateData(copy), /Invalid/)
  })
}
