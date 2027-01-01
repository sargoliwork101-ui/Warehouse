# -*- coding: utf-8 -*-
"""آزمون‌های خالص تقسیم موجودی محصول بین انبارها در مرورگر."""
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


@unittest.skipIf(shutil.which("node") is None, "Node.js نصب نیست")
class WithdrawAllocationLogicTest(unittest.TestCase):
    def test_allocation_is_selected_first_then_other_warehouses(self):
        source = ROOT / "static/js/withdraw/allocations.js"
        script = r"""
const fs = require('fs');
global.window = {};
eval(fs.readFileSync(process.argv[1], 'utf8'));
const rows = [
  {id: 1, name: 'A', quantity: 10, is_active: true},
  {id: 2, name: 'B', quantity: 5, is_active: true}
];
const split = window.buildProductAllocation({
  product: {id: 7, stock_quantity: 15, quantity: 10}, quantity: 12,
  warehouseId: 1, rows
});
if (!split.ok || JSON.stringify(split.allocations) !== JSON.stringify([
  {warehouse_id: 1, qty: 10, warehouse_name: 'A'},
  {warehouse_id: 2, qty: 2, warehouse_name: 'B'}
])) throw new Error('split allocation is wrong: ' + JSON.stringify(split));
const insufficient = window.buildProductAllocation({
  product: {id: 7, stock_quantity: 15, quantity: 10}, quantity: 16,
  warehouseId: 1, rows
});
if (insufficient.ok) throw new Error('insufficient total was accepted');
const inactive = window.buildProductAllocation({
  product: {id: 7, stock_quantity: 15, quantity: 10}, quantity: 12,
  warehouseId: 1, rows: rows.map(row => row.id === 2 ? {...row, is_active: false} : row)
});
if (inactive.ok) throw new Error('inactive warehouse was used');
if (window.withdrawAvailableStock({kind: 'product'}, {stock_quantity: 15, quantity: 10}) !== 15) {
  throw new Error('product limit must use total stock');
}
if (window.withdrawAvailableStock({kind: 'part'}, {quantity: 10}) !== 10) {
  throw new Error('part limit must remain warehouse stock');
}
console.log('withdraw allocations OK');
"""
        proc = subprocess.run(
            ["node", "-e", script, str(source)], cwd=ROOT,
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertIn("withdraw allocations OK", proc.stdout)

    def test_allocation_summary_names_each_warehouse(self):
        source = ROOT / "static/js/withdraw/allocations.js"
        script = r"""
const fs = require('fs');
global.window = {};
eval(fs.readFileSync(process.argv[1], 'utf8'));
const text = window.productAllocationSummary(
  {id: 7, name: 'محصول'}, [
    {warehouse_id: 1, qty: 10, warehouse_name: 'A'},
    {warehouse_id: 2, qty: 2, warehouse_name: 'B'}
  ]
);
if (!text.includes('A') || !text.includes('10') || !text.includes('B') || !text.includes('2')) {
  throw new Error('summary does not identify warehouses: ' + text);
}
console.log('withdraw allocation summary OK');
"""
        proc = subprocess.run(
            ["node", "-e", script, str(source)], cwd=ROOT,
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertIn("withdraw allocation summary OK", proc.stdout)

    def test_product_stocked_only_elsewhere_can_be_issued(self):
        source = ROOT / "static/js/withdraw/allocations.js"
        script = r"""
const fs = require('fs');
global.window = {};
eval(fs.readFileSync(process.argv[1], 'utf8'));
const split = window.buildProductAllocation({
  product: {id: 7, name: 'محصول'}, quantity: 5,
  warehouseId: 1,
  rows: [
    {id: 1, name: 'A', quantity: 0, is_active: true},
    {id: 2, name: 'B', quantity: 5, is_active: true}
  ]
});
if (!split.ok || split.allocations.length !== 1
    || split.allocations[0].warehouse_id !== 2 || split.allocations[0].qty !== 5) {
  throw new Error('stock in another warehouse was not used: ' + JSON.stringify(split));
}
if (split.projections[0].after !== 0 || split.projections[1].after !== 0) {
  throw new Error('projected balances are wrong: ' + JSON.stringify(split));
}
console.log('withdraw other-warehouse stock OK');
"""
        proc = subprocess.run(
            ["node", "-e", script, str(source)], cwd=ROOT,
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertIn("withdraw other-warehouse stock OK", proc.stdout)

    def test_cart_stock_follows_selected_warehouse(self):
        source = ROOT / "static/js/withdraw/allocations.js"
        script = r"""
const fs = require('fs');
global.window = {};
eval(fs.readFileSync(process.argv[1], 'utf8'));
const item = {kind: 'product', id: 7, quantity: 10, totalQuantity: 15};
const stock = window.withdrawCartStock(item, [
  {id: 7, quantity: 0, stock_quantity: 15},
  {id: 8, quantity: 99, stock_quantity: 99}
]);
if (stock.quantity !== 0 || stock.total !== 15) {
  throw new Error('cart kept stale warehouse stock: ' + JSON.stringify(stock));
}
console.log('withdraw cart stock OK');
"""
        proc = subprocess.run(
            ["node", "-e", script, str(source)], cwd=ROOT,
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertIn("withdraw cart stock OK", proc.stdout)

    def test_allocation_confirmation_includes_projected_balances(self):
        source = ROOT / "static/js/withdraw/allocations.js"
        script = r"""
const fs = require('fs');
global.window = {};
eval(fs.readFileSync(process.argv[1], 'utf8'));
const rows = [
  {id: 1, name: 'A', quantity: 10, is_active: true},
  {id: 2, name: 'B', quantity: 5, is_active: true}
];
const split = window.buildProductAllocation({
  product: {id: 7, name: 'محصول'}, quantity: 12,
  warehouseId: 1, rows
});
const expected = [
  {warehouse_id: 1, warehouse_name: 'A', before: 10, after: 0, qty: 10},
  {warehouse_id: 2, warehouse_name: 'B', before: 5, after: 3, qty: 2}
];
if (!split.ok || JSON.stringify(split.projections) !== JSON.stringify(expected)) {
  throw new Error('projected balances are wrong: ' + JSON.stringify(split));
}
const text = window.productAllocationSummary(
  {id: 7, name: 'محصول'}, split.allocations, split.projections
);
if (!text.includes('10 → 0') || !text.includes('5 → 3')
    || !text.includes('برداشت 10') || !text.includes('برداشت 2')) {
  throw new Error('confirmation does not show before/after balances: ' + text);
}
console.log('withdraw projected balances OK');
"""
        proc = subprocess.run(
            ["node", "-e", script, str(source)], cwd=ROOT,
            capture_output=True, text=True, timeout=30,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + proc.stderr)
        self.assertIn("withdraw projected balances OK", proc.stdout)


if __name__ == "__main__":
    unittest.main()
