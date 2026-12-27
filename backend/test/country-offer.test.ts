import { expect, test } from 'bun:test';
import { offerProblem } from '../src/modules/shared-content/definitions';

const plan = ['price_amount', 'price_unit', 'currency'];

test('a plan keeps its unit next to the amount in a country offer', () => {
  expect(offerProblem(plan, { price_amount: '8000.00', price_unit: 'month', currency: 'TRY' })).toBeNull();
  expect(offerProblem(plan, { price_amount: '60000.00', price_unit: 'setup_monthly', currency: 'TRY' })).toBeNull();
  expect(offerProblem(plan, { price_unit: '1 ay' })).toBe('invalid_price_unit');
});

test('amounts, currencies and unknown fields are still checked', () => {
  expect(offerProblem(['price', 'stock_quantity'], { price: null, stock_quantity: '3' })).toBeNull();
  expect(offerProblem(plan, { price_amount: 'month' })).toBe('invalid_amount');
  expect(offerProblem(plan, { price_amount: '-1' })).toBe('invalid_amount');
  expect(offerProblem(plan, { currency: 'tl' })).toBe('invalid_currency');
  expect(offerProblem(plan, { title: 'x' })).toBe('invalid_offer_field');
  expect(offerProblem(plan, [])).toBe('invalid_offer');
});
