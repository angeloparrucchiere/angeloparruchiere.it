import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isLowStock, quantityText, signedQuantity, stockValueCents } from '../lib/magazzino.ts'

test('scorta bassa solo con soglia impostata e giacenza alla soglia o sotto', () => {
  assert.equal(isLowStock({ stock: 2, reorder_level: 3 }), true)
  assert.equal(isLowStock({ stock: 3, reorder_level: 3 }), true)
  assert.equal(isLowStock({ stock: 4, reorder_level: 3 }), false)
  assert.equal(isLowStock({ stock: 0, reorder_level: 0 }), false)
})

test('il segno del movimento segue il tipo', () => {
  assert.equal(signedQuantity('carico', -5), 5)
  assert.equal(signedQuantity('vendita', 2), -2)
  assert.equal(signedQuantity('consumo', 60), -60)
  assert.equal(signedQuantity('rettifica', -3), -3)
})

test('quantità e valore del magazzino', () => {
  assert.equal(quantityText(12000, 'g'), '12.000 g')
  assert.equal(quantityText(1200.5, 'ml'), '1200,5 ml')
  assert.equal(quantityText(3, 'pz'), '3 pz')
  // 6 pezzi a 8 euro + 1000 ml a 7 euro al litro
  assert.equal(stockValueCents([{ stock: 6, cost_cents: 800, unit: 'pz' }, { stock: 1000, cost_cents: 700, unit: 'ml' }]), 5500)
})
