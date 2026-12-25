"""پایداری توضیح مستقل قطعه در ثبت و شارژ و جستجو."""
from test_integration_flows import FlowBase
from test_entry_receipts import EntryReceiptsTest

class PartDescriptionTest(FlowBase):
    def test_new_edit_legacy_save_and_merge_preserve_description(self):
        self.assertEqual(self.add_part(part_description='توضیح نخست').status_code,200)
        part=self.get('/api/parts').get_json()[0]
        self.assertEqual(part['part_description'],'توضیح نخست')
        self.assertEqual(self.add_part(id=part['id'],part_description='توضیح ویرایش').status_code,200)
        self.assertEqual(self.part_row(part['id'])['part_description'],'توضیح ویرایش')
        self.assertEqual(self.add_part(id=part['id']).status_code,200)
        self.assertEqual(self.part_row(part['id'])['part_description'],'توضیح ویرایش')
        self.assertEqual(self.add_part().status_code,200)
        self.assertEqual(self.part_row(part['id'])['part_description'],'توضیح ویرایش')

    def test_force_new_part_with_only_description_difference_registers_separately(self):
        self.assertEqual(self.add_part(part_description='توضیح نخست').status_code,200)
        self.assertEqual(len(self.get('/api/parts').get_json()),1)
        # بدون تأیید صریح کاربر: رفتار ادغام قبلی حفظ می‌شود
        self.assertEqual(self.add_part(qty=10).status_code,200)
        parts=self.get('/api/parts').get_json()
        self.assertEqual(len(parts),1)
        self.assertEqual(parts[0]['quantity'],110)
        # با تأیید کاربر (force_new_part): ردیف جدا با کد تازه، حتی اگر فقط توضیحات متفاوت باشد
        self.assertEqual(self.add_part(qty=7,part_description='توضیح متفاوت',force_new_part=True).status_code,200)
        parts=self.get('/api/parts').get_json()
        self.assertEqual(len(parts),2)
        self.assertEqual(len({p['part_code'] for p in parts}),2)
        self.assertIn('توضیح متفاوت',{p['part_description'] for p in parts})
        self.assertIn('توضیح نخست',{p['part_description'] for p in parts})

class ReceiptDescriptionTest(EntryReceiptsTest):
    def test_receipt_description_only_changes_at_commit_and_stale_is_rejected(self):
        p=self.parts[0]
        self.db.raw.execute('UPDATE parts SET part_description=? WHERE id=?',('قدیم',p['id']));self.db.commit()
        p=self.part_row(p['id']); row=self.row(p)
        row['part_description']='جدید';row['part_description_original']='قدیم'
        self.assertEqual(self.part_row(p['id'])['part_description'],'قدیم')
        response=self.submit([row]);self.assertEqual(response.status_code,200,response.get_data(as_text=True))
        self.assertEqual(self.part_row(p['id'])['part_description'],'جدید')
        self.assertEqual(self.submit([row]).status_code,200)
        row['part_description']='نباید ثبت شود';row['part_description_original']='قدیم'
        import uuid
        self.assertEqual(self.submit([row],key=str(uuid.uuid4())).status_code,409)
        self.assertEqual(self.part_row(p['id'])['part_description'],'جدید')

    def test_conflicting_descriptions_for_same_part_rejected_without_stock_change(self):
        import uuid
        p=self.parts[0];a=self.row(p);b=self.row(p)
        a.update(part_description='الف',part_description_original='')
        b.update(part_description='ب',part_description_original='')
        response=self.submit([a,b],key=str(uuid.uuid4()))
        self.assertEqual(response.status_code,400)
        self.assertEqual(self.stock(p['id']),p['quantity'])
