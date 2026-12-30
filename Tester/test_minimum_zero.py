"""حداقل صفر هشدار را غیرفعال می‌کند، نه محدودیت برداشت را."""
from test_integration_flows import FlowBase, ProjectFlowTest

class MinimumZeroTest(FlowBase):
    def test_creation_and_edit_save_zero_and_keep_default(self):
        self.assertEqual(self.add_part(min_qty=0).status_code,200)
        p=self.get('/api/parts').get_json()[0]
        self.assertEqual(p['min_quantity'],0)
        self.assertEqual(self.add_part(id=p['id'],min_qty=2).status_code,200)
        self.assertEqual(self.part_row(p['id'])['min_quantity'],2)
        self.assertEqual(self.add_part(id=p['id'],min_qty=0).status_code,200)
        self.assertEqual(self.part_row(p['id'])['min_quantity'],0)
        self.assertEqual(self.add_part(val='دیگر',min_qty=None).status_code,200)
        self.assertEqual(next(p for p in self.get('/api/parts').get_json() if p['val']=='دیگر')['min_quantity'],1)

    def test_shortages_ignore_only_explicit_zero_and_retain_other_rules(self):
        self.add_part(qty=0,min_qty=1)
        p=self.get('/api/parts').get_json()[0]
        for qty,minq,expected in [(0,0,False),(1,0,False),(0,1,True),(1,1,True),(2,1,False),(0,None,True)]:
            with self.subTest(qty=qty,minq=minq):
                self.db.raw.execute('UPDATE parts SET quantity=?,min_quantity=? WHERE id=?',(qty,minq,p['id']));self.db.commit()
                report=self.get('/api/inventory/stats').get_json()
                self.assertEqual(bool(report['shortages']),expected)
                self.assertEqual(report['total_quantity'],qty)
                if minq is None and expected: self.assertIsNone(report['shortages'][0]['min'])

    def test_zero_minimum_does_not_allow_overdraw(self):
        self.add_part(qty=0)
        p=self.get('/api/parts').get_json()[0]
        self.db.raw.execute('UPDATE parts SET min_quantity=0 WHERE id=?',(p['id'],));self.db.commit()
        prior=len(self.get('/api/log').get_json())
        result=self.post('/api/withdraw',{'items':[{'id':p['id'],'qty':1}]})
        self.assertEqual(result.status_code,400)
        self.assertEqual(result.get_json()['status'],'shortage')
        self.assertEqual(self.stock(p['id']),0)
        self.assertEqual(len(self.get('/api/log').get_json()),prior)

class MinimumZeroProjectTest(ProjectFlowTest):
    def test_zero_minimum_does_not_bypass_project_shortage(self):
        # [۰.۱۹۳] موجودی از اسناد انباری خوانده می‌شود؛ صفر کردن باید هر دو جا را صفر کند
        self.db.raw.execute('UPDATE parts SET quantity=0,min_quantity=0 WHERE id=?',(self.part_id,))
        self.db.raw.execute('UPDATE part_stock SET quantity=0 WHERE part_id=?',(self.part_id,));self.db.commit()
        self.save_bom(required=1); prior=len(self.get('/api/log').get_json())
        result=self.post('/api/projects/deduct',{'project_id':self.project_id,'count':1,'force':True})
        self.assertEqual(result.get_json()['status'],'shortage')
        self.assertEqual(self.stock(self.part_id),0)
        self.assertEqual(len(self.get('/api/log').get_json()),prior)

class MinimumZeroBrowserTest(FlowBase):
    def test_real_browser_saves_zero_and_both_help_buttons_work(self):
        import os, subprocess
        from pathlib import Path
        if os.environ.get('RUN_PRINT_BROWSER_TEST') != '1': self.skipTest('optional Chromium')
        from flask_test_server import TestServer
        server=TestServer().start()
        try:
            db=server.db.raw
            db.execute("UPDATE parts SET val=?,quantity=?,min_quantity=?,watt=?,tolerance=?,package=?,storage_location=?,tech=?,usd_rate=?,vendor_name=?,buy_date=? WHERE part_code=?",('10k',1,1,'1/4W','1%','0603','کشوی A1','Thin Film',100000,'فروشنده تست','1405/09/10','RES000000001'))
            db.execute("INSERT INTO contacts(name) VALUES (?)",('فروشنده تست',))
            db.execute("INSERT INTO parts(val,quantity,min_quantity,type,part_code) VALUES (?,?,?,?,?)",('کمبود',0,2,'Resistor','RES000000002'))
            db.execute("INSERT INTO parts(val,quantity,min_quantity,type,part_code) VALUES (?,?,?,?,?)",('هشدار خاموش',0,0,'Resistor','RES000000003'))
            db.execute("INSERT INTO parts(val,quantity,min_quantity,type,part_code) VALUES (?,?,?,?,?)",('قدیمی نامشخص',0,None,'Resistor','RES000000004'))
            server.db.commit()
            root=Path(__file__).resolve().parent.parent
            result=subprocess.run(['node',str(root/'Tester/ui_minimum_zero.js'),server.url],cwd=root,capture_output=True,text=True,timeout=100)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
            self.assertEqual(db.execute("SELECT min_quantity FROM parts WHERE part_code='RES000000001'").fetchone()[0],0)
        finally: server.stop()
