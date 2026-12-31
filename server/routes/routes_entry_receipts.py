# نسخه: 0.131
"""ثبت یکجای ورود قطعات، شناسه ضدتکرار و نگهداری برگه انباردار."""
import hashlib
import json
import math
import re
import uuid
from datetime import datetime, date, timedelta
from flask import g, jsonify, request
import server.core.warehouse_stock as warehouse_stock
import server.core.database as database
from server.routes.routes_common import current_username, gregorian_to_jalali

SNAPSHOT = ('val', 'part_code', 'package', 'storage_location', 'type', 'watt', 'tolerance', 'tech')


def allowed():
    user = g.current_user
    return user.get('role') == 'admin' or bool((user.get('permissions') or {}).get('entry'))


def normalize_purchase_date(value):
    digits = str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789')
    text = value.strip().translate(digits)
    match = re.fullmatch(r'(\d{4})/(\d{1,2})/(\d{1,2})', text)
    if not match:
        raise ValueError('تاریخ خرید باید به شکل سال/ماه/روز شمسی باشد.')
    year, month, day = map(int, match.groups())
    if not 1 <= year <= 9377 or not 1 <= month <= 12 or not 1 <= day <= (31 if month <= 6 else 30):
        raise ValueError('تاریخ خرید معتبر نیست.')
    if month == 12 and day == 30:
        dates = [date(year + 622, 3, 18) + timedelta(days=i) for i in range(5)]
        if not any(gregorian_to_jalali(d.year, d.month, d.day) == f'{year}/12/30' for d in dates):
            raise ValueError('روز سی‌ام اسفند در این سال معتبر نیست.')
    return f'{year}/{month:02d}/{day:02d}'


def clean_items(data):
    if not isinstance(data, dict) or not isinstance(data.get('items'), list) or not 1 <= len(data['items']) <= 200:
        raise ValueError('سبد ورود باید بین یک تا ۲۰۰ ردیف داشته باشد.')
    request_id = data.get('request_id')
    try:
        if str(uuid.UUID(request_id)) != request_id: raise ValueError()
    except (ValueError, TypeError, AttributeError):
        raise ValueError('شناسه برگه معتبر نیست.')
    clean = []
    description_updates = {}
    for item in data['items']:
        if not isinstance(item, dict) or type(item.get('part_id')) is not int or item['part_id'] <= 0:
            raise ValueError('شناسه قطعه معتبر نیست.')
        qty = item.get('qty')
        if type(qty) is not int or not 1 <= qty <= 2147483647:
            raise ValueError('تعداد خرید باید عدد صحیح و بزرگ‌تر از صفر باشد.')
        vals = []
        for key in ('price', 'usd_rate'):
            v = item.get(key)
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or v <= 0 or v > 1e15:
                raise ValueError('قیمت هر عدد و نرخ دلار باید عدد مثبت و معتبر باشند.')
            vals.append(v)
        texts = {}
        for key in ('vendor_name', 'date', 'invoice_number', 'reason'):
            v = item.get(key, '')
            if not isinstance(v, str) or len(v) > 500 or (key in ('vendor_name', 'date') and not v.strip()):
                raise ValueError('فروشنده و تاریخ الزامی و اطلاعات متنی باید معتبر باشند.')
            texts[key] = normalize_purchase_date(v) if key == 'date' else v.strip()
        links = item.get('purchase_links', [])
        if not isinstance(links, list) or len(links) > 5 or any(not isinstance(x, str) or len(x) > 2000 for x in links):
            raise ValueError('لینک‌های خرید معتبر نیستند.')
        snapshot = item.get('snapshot')
        if not isinstance(snapshot, dict) or any(k not in snapshot or (snapshot[k] is not None and (not isinstance(snapshot[k], str) or len(snapshot[k]) > 2000)) for k in SNAPSHOT):
            raise ValueError('مشخصات قطعه کامل نیست؛ دوباره آن را انتخاب کنید.')
        # [۰.۲.۰۸] انبار مقصد هر ردیف: خالی = انبار پیش‌فرض (سازگار با سبدهای قدیمی)
        warehouse_id = item.get('warehouse_id')
        if warehouse_id in (None, ''):
            warehouse_id = None
        elif type(warehouse_id) is not int or warehouse_id <= 0:
            raise ValueError('انبار مقصد این ردیف معتبر نیست؛ دوباره انتخابش کنید.')
        row = {'part_id': item['part_id'], 'qty': qty, 'price': vals[0], 'usd_rate': vals[1], **texts,
               'warehouse_id': warehouse_id,
               'purchase_links': links, 'snapshot': {k: snapshot[k] for k in SNAPSHOT}}
        # Preserve old retry payload hashes; only new clients include description fields.
        if 'part_description' in item or 'part_description_original' in item:
            for field in ('part_description', 'part_description_original'):
                if not isinstance(item.get(field), str) or len(item[field]) > 5000:
                    raise ValueError('توضیحات قطعه نامعتبر است.')
                row[field] = item[field]
            change = (row['part_description_original'], row['part_description'])
            if item['part_id'] in description_updates and description_updates[item['part_id']] != change:
                raise ValueError('توضیحات یک قطعه در ردیف‌های سبد متفاوت است؛ آن‌ها را یکسان کنید.')
            description_updates[item['part_id']] = change
        clean.append(row)
    return request_id, clean


def register_entry_receipts_routes(app, server_state):
    @app.route('/api/entry-receipts', methods=['POST'])
    def create_entry_receipt():
        if not allowed(): return jsonify({'error': 'دسترسی ثبت ورود ندارید.'}), 403
        try:
            request_id, items = clean_items(request.get_json(silent=True))
        except ValueError as exc:
            return jsonify({'error': str(exc), 'not_committed': True}), 400
        username = current_username()
        digest = hashlib.sha256(json.dumps(items, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            conn.start_transaction()
            cursor.execute('SELECT * FROM entry_receipts WHERE request_id=%s FOR UPDATE', (request_id,))
            old = cursor.fetchone()
            if old:
                conn.rollback()
                if old['username'] != username or old['payload_hash'] != digest:
                    return jsonify({'error': 'شناسه برگه قبلاً با اطلاعات متفاوت ثبت شده است.'}), 409
                return jsonify({'success': True, 'receipt': json.loads(old['receipt_json'])})
            # رزرو شناسه در همان تراکنش؛ کلید یکتا جلوی ثبت تکراری را می‌گیرد.
            cursor.execute('INSERT INTO entry_receipts (request_id, username, payload_hash, receipt_json) VALUES (%s,%s,%s,%s)', (request_id, username, digest, '{}'))
            parts = {}
            for part_id in sorted({x['part_id'] for x in items}):
                cursor.execute('SELECT * FROM parts WHERE id=%s FOR UPDATE', (part_id,))
                part = cursor.fetchone()
                if not part:
                    conn.rollback(); return jsonify({'error': 'قطعه‌ای از سبد حذف شده است؛ سبد را بررسی کنید.', 'part_id': part_id, 'not_committed': True}), 409
                parts[part_id] = part
            for item in items:
                part = parts[item['part_id']]
                if 'part_description_original' in item and (part.get('part_description') or '') != item['part_description_original']:
                    conn.rollback(); return jsonify({'error': 'توضیحات قطعه تغییر کرده است؛ قطعه را دوباره انتخاب کنید.', 'part_id': item['part_id'], 'not_committed': True}), 409
                if any((part.get(k) or '') != (item['snapshot'].get(k) or '') for k in SNAPSHOT):
                    conn.rollback(); return jsonify({'error': 'مشخصات یا محل قطعه تغییر کرده است؛ سبد را بررسی کنید.', 'part_id': item['part_id'], 'not_committed': True}), 409
            warehouse_names = {}
            for warehouse_id in sorted({x['warehouse_id'] for x in items if x.get('warehouse_id')}):
                cursor.execute('SELECT id, name, is_active FROM warehouses WHERE id=%s', (warehouse_id,))
                row = cursor.fetchone()
                if not row or not int(row.get('is_active') or 0):
                    conn.rollback(); return jsonify({'error': 'انبار مقصد این سبد پیدا نشد یا غیرفعال است؛ آن را دوباره انتخاب کنید.', 'not_committed': True}), 409
                warehouse_names[int(warehouse_id)] = row.get('name') or ''
            default_warehouse = warehouse_stock.default_warehouse_id(cursor)
            now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            receipt = {'id': request_id, 'username': username, 'timestamp': now, 'items': []}
            for item in items:
                part = parts[item['part_id']]
                if (part['quantity'] or 0) + item['qty'] > 2147483647:
                    conn.rollback(); return jsonify({'error': 'موجودی از حد مجاز بیشتر می‌شود.', 'part_id': item['part_id'], 'not_committed': True}), 400
                cursor.execute('UPDATE parts SET quantity=quantity+%s, toman_price=%s, usd_rate=%s, vendor_name=%s, buy_date=%s, invoice_number=%s, reason=%s, purchase_links=%s, last_modified_by=%s, entry_date=%s WHERE id=%s',
                               (item['qty'], item['price'], item['usd_rate'], item['vendor_name'], item['date'], item['invoice_number'], item['reason'], json.dumps(item['purchase_links'], ensure_ascii=False), username, now, item['part_id']))
                if 'part_description' in item:
                    cursor.execute('UPDATE parts SET part_description=%s WHERE id=%s', (item['part_description'], item['part_id']))
                part['quantity'] = (part['quantity'] or 0) + item['qty']
                cursor.execute('''INSERT INTO purchase_log (part_id, val, quantity_added, unit_price, vendor_name, purchase_date, reason, edit_reason, operation_type, username, watt, tolerance, package, type, storage_location, tech, usd_rate, invoice_number, part_code, timestamp, list5, list6, list7, list8, list9, list10)
                                  VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)''',
                               (item['part_id'], part['val'], item['qty'], item['price'], item['vendor_name'], item['date'], item['reason'], 'ورود گروهی', 'ENTRY (Refill)', username, part['watt'], part['tolerance'], part['package'], part['type'], part['storage_location'], part['tech'], item['usd_rate'], item['invoice_number'], part['part_code'], now, *[part.get('list'+str(i)) for i in range(5,11)]))
                # [۰.۱۹۱] حرکت موجودی: ورودِ برگه در انبار پیش‌فرض، وصل به همین سند تاریخچه
                target_warehouse = item.get('warehouse_id') or default_warehouse
                _, stock_error, stock_status = warehouse_stock.apply_change(
                    cursor, item['part_id'], target_warehouse, item['qty'], 'in',
                    reference=item['invoice_number'] or '', username=username, note='ورود گروهی',
                    created_at=now, log_id=cursor.lastrowid,
                )
                if stock_error:
                    conn.rollback()
                    return jsonify({'error': stock_error, 'part_id': item['part_id'], 'not_committed': True}), stock_status
                warehouse_stock.sync_total(cursor, item['part_id'])
                receipt['items'].append({'part_id': item['part_id'], 'val': part['val'], 'part_code': part['part_code'], 'package': part['package'], 'type': part['type'], 'watt': part['watt'], 'tolerance': part['tolerance'], 'tech': part['tech'], 'storage_location': part['storage_location'], 'qty': item['qty'],
                                       'warehouse_id': target_warehouse, 'warehouse': warehouse_names.get(target_warehouse, '')})
            cursor.execute('UPDATE entry_receipts SET receipt_json=%s WHERE request_id=%s', (json.dumps(receipt, ensure_ascii=False), request_id))
            conn.commit()
            return jsonify({'success': True, 'receipt': receipt})
        except Exception:
            conn.rollback()
            app.logger.exception('خطا در ثبت ورود گروهی')
            return jsonify({'error': 'ثبت انجام نشد یا نتیجه مشخص نیست؛ با همین سبد دوباره بررسی کنید.'}), 500
        finally:
            cursor.close(); conn.close()

    @app.route('/api/entry-receipts', methods=['GET'])
    def list_entry_receipts():
        if not allowed(): return jsonify({'error': 'دسترسی ورود ندارید.'}), 403
        # رابط قدیمی همچنان فهرست ۱۰۰ مورد آخر را دریافت می‌کند.
        paginated = 'page' in request.args
        if paginated:
            try:
                page = int(request.args.get('page', '1'))
                if page < 1 or page > 1000000: raise ValueError()
                q = request.args.get('q', '').strip()
                if len(q) > 200: raise ValueError()
                selected_date = request.args.get('date', '').strip()
                day = None
                if selected_date:
                    normalized = normalize_purchase_date(selected_date)
                    y = int(normalized[:4])
                    # تبدیل بدون وابستگی جدید، با همان تقویم موجود برنامه.
                    if not 1 <= y <= 9377: raise ValueError()
                    start = date(y + 621, 1, 1)
                    day = next((start + timedelta(days=i) for i in range(730)
                                if tuple(map(int, gregorian_to_jalali(*(start + timedelta(days=i)).timetuple()[:3]).split('/'))) == tuple(map(int, normalized.split('/')))), None)
                    if day is None: raise ValueError()
            except (ValueError, OverflowError):
                return jsonify({'error':'شماره صفحه یا تاریخ جستجو معتبر نیست.'}), 400
        conn = database.get_db_connection(); cursor = conn.cursor(dictionary=True)
        try:
            if not paginated:
                cursor.execute('SELECT request_id, username, created_at FROM entry_receipts ORDER BY created_at DESC LIMIT 100')
                return jsonify([{'id': x['request_id'], 'username': x['username'], 'timestamp': str(x['created_at'])} for x in cursor.fetchall()])
            where=[]; params=[]
            if q:
                escaped = q.replace('!', '!!').replace('%', '!%').replace('_', '!_')
                where.append("(request_id LIKE %s ESCAPE '!' OR username LIKE %s ESCAPE '!')")
                params.extend(['%' + escaped + '%'] * 2)
            if day:
                where.append('created_at >= %s AND created_at < %s')
                params.extend([day.isoformat() + ' 00:00:00', (day + timedelta(days=1)).isoformat() + ' 00:00:00'])
            condition = ' WHERE ' + ' AND '.join(where) if where else ''
            cursor.execute('SELECT COUNT(*) AS total FROM entry_receipts' + condition, params)
            total = cursor.fetchone()['total']
            cursor.execute('SELECT request_id, username, created_at FROM entry_receipts' + condition + ' ORDER BY created_at DESC, request_id DESC LIMIT %s OFFSET %s', params + [20, (page-1)*20])
            items = [{'id': x['request_id'], 'username': x['username'], 'timestamp': str(x['created_at'])} for x in cursor.fetchall()]
            return jsonify({'items': items, 'total': total, 'page': page, 'page_size': 20})
        finally:
            cursor.close(); conn.close()

    @app.route('/api/entry-receipts/<request_id>', methods=['GET'])
    def get_entry_receipt(request_id):
        if not allowed(): return jsonify({'error': 'دسترسی ورود ندارید.'}), 403
        conn = database.get_db_connection(); cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('SELECT receipt_json FROM entry_receipts WHERE request_id=%s', (request_id,))
            row = cursor.fetchone()
            if not row: return jsonify({'error': 'برگه یافت نشد.'}), 404
            return jsonify({'receipt': json.loads(row['receipt_json'])})
        finally:
            cursor.close(); conn.close()
