# ==============================================================================
# نسخه: 0.2.30
# فایل: routes_parts.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# هستهٔ انبار: قطعات، ثبت ورود، برداشت، حذف، لاگ و آمار موجودی.
# این فایل بخشی از routes.py است که برای خوانایی به فایل جداگانه منتقل شده؛
# منطق هیچ اندپوینتی تغییر نکرده و فقط محل تعریف آن‌ها جدا شده است.
# اتصال با register_routes در routes.py انجام می‌شود.
# ==============================================================================

import json
import math
from datetime import datetime
from decimal import Decimal

from flask import jsonify, request, Response

import server.core.database as database
import server.core.usd_sources as services
from server.core.db_migrations import compute_part_dedup_hash, next_part_code
from server.core.parts_query import (
    build_parts_where,
    matches_exact,
    parse_after_id,
    parse_exact_conditions,
    parse_include_counts,
    parse_pagination,
)
import server.core.warehouse_stock as warehouse_stock
from server.core import product_stock as product_stock_core
from server.core.part_codes import rename_code_references, resolve_part_code
from server.core.warehouses import ensure_default_warehouse, resolve_entry_warehouse
from server.routes.routes_common import current_username, get_current_jalali_date

_PART_WRITE_COLUMNS = (
    "val", "watt", "tolerance", "package", "type", "buy_date", "quantity",
    "toman_price", "reason", "min_quantity", "vendor_name", "last_modified_by",
    "storage_location", "tech", "usd_rate", "purchase_links", "invoice_number",
    "entry_date", "part_code", "list5", "list6", "list7", "list8", "list9",
    "list10", "part_description", "dedup_hash",
)


def _read_count(row) -> int:
    if not row:
        return 0
    return int(row["cnt"] if isinstance(row, dict) else row[0])


def _strict_int(value, label: str, minimum: int = -2147483648, maximum: int = 2147483647) -> int:
    """اعتبارسنجی سخت‌گیرانهٔ عدد صحیح برای جلوگیری از انحراف موجودی (رد float و bool)."""
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"{label} باید عدد صحیح باشد.")
    if not minimum <= value <= maximum:
        raise ValueError(f"{label} خارج از محدودهٔ مجاز است.")
    return value


def register_parts_routes(app, server_state):
    @app.route('/api/parts', methods=['GET'])
    def get_parts():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            if request.args.get('paged') != '1':
                cursor.execute('SELECT * FROM parts ORDER BY id DESC')
                parts = cursor.fetchall()
                return jsonify(parts)

            try:
                limit, offset = parse_pagination(
                    request.args.get('limit'),
                    request.args.get('offset'),
                )
                after_id = parse_after_id(request.args.get('after_id'))
                include_counts = parse_include_counts(request.args.get('include_counts'), after_id)
                exact_conditions = parse_exact_conditions(request.args.get('exact'))
                where_sql, params = build_parts_where(
                    tokens_raw=request.args.get('tokens'),
                    code_raw=request.args.get('code'),
                    specs_raw=request.args.get('specs'),
                    exact_conditions=exact_conditions,
                    category_raw=request.args.get('category'),
                )
            except ValueError as exc:
                return jsonify({"error": str(exc)}), 400

            total_all = None
            total = None
            if include_counts:
                cursor.execute('SELECT COUNT(*) AS cnt FROM parts')
                total_all = _read_count(cursor.fetchone())
                if where_sql:
                    cursor.execute(f'SELECT COUNT(*) AS cnt FROM parts WHERE {where_sql}', tuple(params))
                    total = _read_count(cursor.fetchone())
                else:
                    total = total_all

            # دریافت limit+1 ردیف تا بدون COUNT(*) اضافی مشخص شود صفحهٔ بعدی وجود دارد یا نه
            page_clauses = []
            page_params = list(params)
            if where_sql:
                page_clauses.append(f'({where_sql})')
            if after_id is not None:
                page_clauses.append('id < %s')
                page_params.append(after_id)
                effective_offset = 0
            else:
                effective_offset = offset

            page_where = f" WHERE {' AND '.join(page_clauses)}" if page_clauses else ''
            cursor.execute(
                f'SELECT * FROM parts{page_where} ORDER BY id DESC LIMIT %s OFFSET %s',
                tuple(page_params) + (limit + 1, effective_offset),
            )
            fetched = cursor.fetchall()
            has_more = len(fetched) > limit
            items = fetched[:limit]
            if exact_conditions:
                # کولیشن MySQL می‌تواند حرف بزرگ/کوچک یا فاصلهٔ انتهایی را یکی بداند؛
                # تأیید نهایی با همان قاعدهٔ خامِ مسیر ذخیره انجام می‌شود تا لیست و ذخیره یک حرف بزنند.
                items = [row for row in items if matches_exact(row, exact_conditions)]
            next_cursor = items[-1]["id"] if has_more and items else None

            return jsonify({
                "items": items,
                "total": total,
                "total_all": total_all,
                "limit": limit,
                "offset": effective_offset,
                "has_more": has_more,
                "next_cursor": next_cursor,
            })
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # [تگ: تابع کمکی تشخیص تغییرات]
    # مقایسه داده‌های قدیم و جدید و تولید گزارش متنی از تغییرات برای ثبت در لاگ
    # ------------------------------------------------------------------------------
    # [تگ: تابع کمکی گزارش تغییرات - نسخه کامل و دقیق]
    def generate_change_report(old_data, new_data):
        changes = []

        # لیست کامل تمام فیلدهایی که باید چک شوند (هیچ موردی حذف نشده است)
        field_labels = {
            'val': 'نام قطعه',
            'quantity': 'موجودی',
            'unit': 'واحد',
            'toman_price': 'قیمت (تومان)',
            'usd_rate': 'نرخ دلار',
            'type': 'دسته',
            'package': 'پکیج',
            'tolerance': 'تولرانس',
            'watt': 'توان/مشخصه',
            'tech': 'تکنولوژی',
            'vendor_name': 'فروشنده',
            'storage_location': 'آدرس/محل نگهداری',
            'part_code': 'کد انبار',
            'invoice_number': 'شماره فاکتور',
            'min_quantity': 'حد حداقل',
            'buy_date': 'تاریخ خرید',
            'purchase_links': 'لینک خرید',
            'reason': 'دلیل خرید/پروژه',
            'part_description': 'توضیحات قطعه',
            'list5': 'فیلد ۵', 'list6': 'فیلد ۶', 'list7': 'فیلد ۷', 
            'list8': 'فیلد ۸', 'list9': 'فیلد ۹', 'list10': 'فیلد ۱۰'
        }

        # نگاشت نام‌های احتمالی متفاوت در فرانت‌اند به نام‌های دیتابیس
        key_map = {
            'qty': 'quantity', 
            'price_toman': 'toman_price',
            'price': 'toman_price',
            'location': 'storage_location',
            'pkg': 'package', 
            'tol': 'tolerance',
            'desc': 'description',
            'date': 'buy_date',
            'min_qty': 'min_quantity'
        }

        for key, label in field_labels.items():
            # دریافت مقدار جدید (اول با کلید اصلی، اگر نبود با کلید جایگزین)
            new_val = new_data.get(key)
            if new_val is None:
                # جستجوی کلید معادل در دیتای ورودی فرانت
                front_key = next((k for k, v in key_map.items() if v == key), key)
                new_val = new_data.get(front_key)

            # دریافت مقدار قدیم
            old_val = old_data.get(key)

            # تبدیل به رشته و حذف فاصله‌ها برای مقایسه دقیق
            s_new = str(new_val if new_val is not None else '').strip()
            s_old = str(old_val if old_val is not None else '').strip()

            # نادیده گرفتن تفاوت‌های جزئی در اعداد اعشاری (مثلاً 100.0 با 100) و None با ''
            if s_old == 'None': s_old = ''
            if s_new == 'None': s_new = ''

            try:
                # اگر هر دو عدد هستند، مقایسه عددی کن
                if s_old and s_new and float(s_old) == float(s_new): continue
            except ValueError:
                pass

            # اگر واقعاً تغییری رخ داده باشد
            if s_new != s_old:
                if not s_old:
                    changes.append(f"{label}: {s_new}")
                else:
                    changes.append(f"{label}: {s_old} -> {s_new}")

        # [نکته مهم]: اگر لیست تغییرات خالی بود، None برمی‌گرداند تا در تابع اصلی لاگ نشود
        return " | ".join(changes) if changes else None

    # ------------------------------------------------------------------------------
    # ذخیره قطعه: ثبت قطعه جدید، شارژ موجودی یا ویرایش مشخصات فنی
    # ------------------------------------------------------------------------------

    @app.route('/api/save', methods=['POST'])
    def save_part():
        try:
            d = request.json
            part_id = d.get('id'); username = current_username()
            description = d.get('part_description')
            if description is not None and (not isinstance(description, str) or len(description)>5000):
                return jsonify({'error': 'توضیحات قطعه نامعتبر یا بیش از ۵۰۰۰ نویسه است.'}), 400

            # تبدیل و پاکسازی اعداد
            raw_price = str(d.get("price", "")).replace(',', ''); price = float(raw_price) if raw_price and raw_price.replace('.', '', 1).isdigit() else 0.0
            raw_usd = str(d.get("usd_rate", "")).replace(',', ''); usd_rate = float(raw_usd) if raw_usd and raw_usd.replace('.', '', 1).isdigit() else 0.0
            inv_num = d.get("invoice_number", "")

            # زمان دقیق سرور
            now_dt = datetime.now()
            current_timestamp = now_dt.strftime("%Y-%m-%d %H:%M:%S")

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                # [۰.۱۹۰] انبار ورود و آدرسش: اگر انبار مشخص نشود انبار پیش‌فرض استفاده می‌شود
                warehouse_id, warehouse_error, warehouse_status = resolve_entry_warehouse(
                    cursor, d.get("warehouse_id"), d.get("location")
                )
                if warehouse_error:
                    conn.rollback()
                    return jsonify({"success": False, "error": warehouse_error}), warehouse_status
                # بررسی و قفل قطعه پیش از محاسبه تغییرات
                old_part_code = ""
                if part_id:
                    cursor.execute("SELECT id, part_code FROM parts WHERE id = %s FOR UPDATE", (part_id,))
                    locked_row = cursor.fetchone()
                    if not locked_row: part_id = None
                    else: old_part_code = locked_row.get("part_code") or ""

                # تعداد منفی در ثبت، ادغام و ویرایش مجاز نیست.
                if Decimal(str(d.get("qty") or 0)) < 0:
                    conn.rollback()
                    return jsonify({"success": False, "error": "تعداد یا موجودی قطعه نمی‌تواند منفی باشد."}), 400

                # [۰.۲۰۱] کد قطعه: ۹ رقم دست کاربر، سه حرف از دستهٔ قطعه (از این‌جا دستی عوض نمی‌شود).
                # کد خالی یعنی «دست نزن»: در ثبت خودکار ساخته می‌شود و در ویرایش کد قبلی می‌ماند.
                cursor.execute("SELECT `value` FROM app_config WHERE `key` = 'component_config'")
                row_cfg = cursor.fetchone()
                component_config = json.loads(row_cfg['value']) if row_cfg else {}
                expected_prefix = (component_config.get(d.get("type")) or {}).get("prefix") or "PRT"
                part_code, code_error, code_status = resolve_part_code(
                    cursor, d.get("part_code", ""), expected_prefix,
                    part_id=part_id, old_code=old_part_code,
                )
                if code_error:
                    conn.rollback()
                    return jsonify({"success": False, "error": code_error}), code_status
                part_code = part_code or ""

                links = d.get("purchase_links", []); links_json = json.dumps(links[:5]) if isinstance(links, list) else "[]"

                # دیکشنری داده‌های جدید (Payload) به همراه هش ایندکس‌شدهٔ تشخیص تکراری
                dedup_hash = compute_part_dedup_hash(
                    d.get("val", ""), d.get("watt", ""), d.get("tol", ""),
                    d.get("pkg", ""), d.get("type", ""), d.get("tech", ""), d.get("location", ""),
                )
                payload = {
                    "val": d.get("val", ""), "watt": d.get("watt", ""), "tolerance": d.get("tol", ""), "package": d.get("pkg", ""), "type": d.get("type", ""), 
                    "buy_date": d.get("date", ""), "quantity": int(d.get("qty") or 0), "toman_price": price, 
                    "reason": d.get("reason", ""), "min_quantity": int(1 if d.get("min_qty") is None or d.get("min_qty") == "" else d.get("min_qty")), "vendor_name": d.get("vendor_name", ""),
                    "last_modified_by": username, "storage_location": d.get("location", ""), "tech": d.get("tech", ""), 
                    "usd_rate": usd_rate, "purchase_links": links_json, "invoice_number": inv_num, "entry_date": current_timestamp, "part_code": part_code,
                    "list5": d.get("list5", ""), "list6": d.get("list6", ""), "list7": d.get("list7", ""), 
                    "list8": d.get("list8", ""), "list9": d.get("list9", ""), "list10": d.get("list10", ""),
                    "part_description": description if description is not None else "",
                    "dedup_hash": dedup_hash,
                }

                rid = None
                # شمارندهٔ اصلاح ارجاع‌های کد در تاریخچه/برگه‌ها (فقط در ویرایش کد پر می‌شود)
                code_references = {"history": 0, "receipts": 0}
                qty_change = payload['quantity']
                op = 'ENTRY (New)'
                final_edit_report = "" # متنی که قرار است در ستون edit_reason ذخیره شود
                # [۰.۱۸۴] سند تایید: همین‌ها بعد از commit از دیتابیس خوانده و به کاربر برگردانده می‌شوند
                quantity_before = 0
                action = 'insert'

                # --- سناریوی ۱: ویرایش قطعه موجود ---
                if part_id:
                    cursor.execute('SELECT * FROM parts WHERE id = %s', (part_id,))
                    old_data = cursor.fetchone()

                    if old_data:
                        if description is None: payload['part_description'] = old_data.get('part_description') or ''
                        # [۰.۱۸۴] کد انبار هرگز با ویرایش پاک نمی‌شود؛ فرم ویرایش کد را خالی می‌فرستد
                        if not payload.get('part_code'):
                            payload['part_code'] = old_data.get('part_code') or ''
                        # محاسبه تغییر تعداد
                        old_q = old_data['quantity']
                        quantity_before = int(old_q or 0)
                        qty_change = payload['quantity'] - old_q
                        action = 'refill' if qty_change > 0 else 'update'

                        if qty_change > 0: op = 'ENTRY (Refill)'
                        elif qty_change < 0: op = 'UPDATE (Decrease)'
                        else: op = 'UPDATE (Edit)'

                        # [استفاده از تابع هوشمند] تولید گزارش تغییرات
                        final_edit_report = generate_change_report(old_data, payload)

                        # قانون مهم: اگر هیچ چیزی تغییر نکرده، عملیات کنسل می‌شود و «موفقیت» اعلام نمی‌شود
                        if qty_change == 0 and not final_edit_report:
                            conn.rollback()
                            return jsonify({
                                "success": False,
                                "action": "no_change",
                                "message": "هیچ تغییری اعمال نشد؛ چیزی ذخیره نشد.",
                            }), 409

                        # انجام آپدیت با نگاشت صریح ستون‌ها (بدون تکیه به ترتیب دیکشنری)
                        set_clause = ", ".join(f"{col}=%s" for col in _PART_WRITE_COLUMNS)
                        write_vals = tuple(payload[col] for col in _PART_WRITE_COLUMNS)
                        cursor.execute(f"UPDATE parts SET {set_clause} WHERE id=%s", (*write_vals, part_id))
                        rid = part_id
                        # [۰.۲.۰۹] کد اصلاح شد → همان کد تازه در تاریخچه و برگه‌های ورود هم بنشیند
                        code_references = rename_code_references(cursor, part_id, old_part_code, part_code)

                # --- سناریوی ۲: قطعه جدید (یا ادغام) ---
                if not rid:
                    # جستجوی نقطه‌ای ایندکس‌شده با dedup_hash + تطبیق دقیق ۷ فیلد برای ایمنی از collision
                    # استثنا: اگر کاربر در فرم ثبت قطعهٔ جدید، متفاوت‌بودن (حتی فقط در توضیحات) را صریحاً تأیید کرده باشد
                    # (force_new_part)، قطعه جدا با کد تازه ثبت می‌شود و روی قطعهٔ قبلی ادغام نمی‌شود.
                    cursor.execute(
                        "SELECT id, quantity, part_code, val, watt, tolerance, package, type, tech, storage_location, "
                        "part_description, list5, list6, list7, list8, list9, list10 "
                        "FROM parts WHERE dedup_hash = %s FOR UPDATE",
                        (dedup_hash,),
                    )
                    candidates = cursor.fetchall()
                    match_keys = ('val', 'watt', 'tolerance', 'package', 'type', 'tech', 'storage_location')
                    # «دوقلوی عیناً یکسان» یعنی هر ۷ فیلد هش + توضیحات و فیلدهای list5..list10 هم برابر باشند؛
                    # چنین ردیفی حتی با force_new_part هم ادغام می‌شود، چون هیچ مورد متفاوتی وجود ندارد.
                    identity_keys = match_keys + ('part_description', 'list5', 'list6', 'list7', 'list8', 'list9', 'list10')
                    exact_match = next(
                        (row for row in candidates if all((row.get(k) or '') == (payload[k] or '') for k in match_keys)),
                        None,
                    )
                    exact_twin = next(
                        (row for row in candidates if all((row.get(k) or '') == (payload[k] or '') for k in identity_keys)),
                        None,
                    )
                    existing = exact_twin if d.get("force_new_part") else exact_match

                    if existing:
                        # ادغام با موجودی قبلی (نباید «ثبت تازه» گزارش شود)
                        action = 'merge'
                        quantity_before = int(existing['quantity'] or 0)
                        rid = existing['id']
                        new_qty = existing['quantity'] + qty_change
                        op = 'ENTRY (Refill - Merge)'
                        final_edit_report = "افزایش موجودی از طریق ادغام با قطعه جدید"

                        if existing.get('part_code'):
                            payload['part_code'] = existing['part_code']

                        cursor.execute("UPDATE parts SET quantity=%s, toman_price=%s, buy_date=%s, vendor_name=%s, last_modified_by=%s, reason=%s, usd_rate=%s, purchase_links=%s, invoice_number=%s, entry_date=%s, part_code=%s WHERE id=%s", (new_qty, payload['toman_price'], payload['buy_date'], payload['vendor_name'], username, payload['reason'], payload['usd_rate'], payload['purchase_links'], payload['invoice_number'], payload['entry_date'], payload['part_code'], rid))
                        if description:
                            cursor.execute("UPDATE parts SET part_description=%s WHERE id=%s", (description, rid))
                    else:
                        # کاملاً جدید: حالا که درج واقعی قطعی است، کد تازه از روی آخرین کد همان دسته + ۱ ساخته می‌شود.
                        if not payload.get('part_code'):
                            prefix = (component_config.get(payload.get("type")) or {}).get("prefix", "PRT")
                            payload['part_code'] = next_part_code(cursor, prefix, payload.get("type"))
                        # کاملاً جدید با فهرست صریح ستون‌ها
                        final_edit_report = "ثبت اولیه قطعه"
                        cols_sql = ", ".join(_PART_WRITE_COLUMNS)
                        ph_sql = ", ".join(["%s"] * len(_PART_WRITE_COLUMNS))
                        write_vals = tuple(payload[col] for col in _PART_WRITE_COLUMNS)
                        cursor.execute(f"INSERT INTO parts ({cols_sql}) VALUES ({ph_sql})", write_vals)
                        rid = cursor.lastrowid

                # ثبت در لاگ با گزارش کامل تغییرات
                log_sql = """
                    INSERT INTO purchase_log (
                        part_id, val, quantity_added, unit_price, vendor_name, purchase_date, 
                        reason, edit_reason, operation_type, username, watt, tolerance, package, type, 
                        storage_location, tech, usd_rate, invoice_number, part_code, timestamp,
                        list5, list6, list7, list8, list9, list10
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """
                log_params = (
                    rid, payload['val'], qty_change, payload['toman_price'], payload['vendor_name'], payload['buy_date'],
                    payload['reason'], final_edit_report, op, username, payload['watt'], payload['tolerance'], payload['package'], payload['type'],
                    payload['storage_location'], payload['tech'], payload['usd_rate'], inv_num, payload['part_code'], current_timestamp,
                    payload['list5'], payload['list6'], payload['list7'], payload['list8'], payload['list9'], payload['list10']
                )

                cursor.execute(log_sql, log_params)
                log_id = cursor.lastrowid

                # [۰.۱۹۱] حرکت موجودی در انبار انتخاب‌شده، وصل به همان سند تاریخچه
                stock_kind = 'in' if qty_change > 0 else ('out' if qty_change < 0 else 'edit')
                _, stock_error, stock_status = warehouse_stock.apply_change(
                    cursor, rid, warehouse_id, qty_change, stock_kind,
                    reference=inv_num or (payload.get('part_code') or ''),
                    username=username, note=op,
                    location=payload.get('storage_location') or '',
                    created_at=current_timestamp, log_id=log_id,
                )
                if stock_error:
                    conn.rollback()
                    return jsonify({"success": False, "error": stock_error}), stock_status
                warehouse_stock.sync_total(cursor, rid)
                conn.commit()

                # [۰.۱۸۴] سند تایید واقعی: همان ردیفی که همین حالا در دیتابیس ذخیره شد
                cursor.execute("SELECT id, part_code, quantity FROM parts WHERE id = %s", (rid,))
                saved = cursor.fetchone() or {}
                quantity_after = int(saved.get('quantity') or 0)
                warehouse_quantity = warehouse_stock.quantity_in(cursor, rid, warehouse_id)
                cursor.execute("SELECT name FROM warehouses WHERE id = %s", (warehouse_id,))
                warehouse_row = cursor.fetchone() or {}
                warehouse_name = (warehouse_row.get('name') if isinstance(warehouse_row, dict) else None) or ''
                return jsonify({
                    "success": True,
                    "action": action,
                    "part": {
                        "id": saved.get('id', rid),
                        "part_code": saved.get('part_code') or "",
                        "quantity": quantity_after,
                    },
                    "quantity_before": quantity_before,
                    "quantity_added": qty_change,
                    "quantity_after": quantity_after,
                    "warehouse": {
                        "id": warehouse_id,
                        "name": warehouse_name,
                        "quantity": warehouse_quantity,
                    },
                    "log_id": log_id,
                    "code_updates": code_references,
                })
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
                conn.close()
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        except Exception:
            app.logger.exception('خطا در ذخیره قطعه')
            return jsonify({"error": "خطای داخلی سرور هنگام ذخیره قطعه رخ داد."}), 500

    # ------------------------------------------------------------------------------
    # برداشت کالا: ثبت خروج قطعات از انبار برای مصارف پروژه‌ای
    # ------------------------------------------------------------------------------
    # ------------------------------------------------------------------------------
    # برداشت کالا: ثبت خروج + ثبت توضیحات اصلاح + گزارش تغییر موجودی (هوشمند)
    # ------------------------------------------------------------------------------

    @app.route('/api/withdraw', methods=['POST'])
    def withdraw_parts():
        try:
            data = request.json
            items = data.get('items', [])
            project_name = data.get('project', 'General Usage')
            username = current_username()

            # دریافت توضیحات دستی کاربر
            user_note = data.get('description', '') or data.get('edit_reason', '')

            # [۰.۱۹۹] محصول هم مثل قطعه از همین پنل خارج می‌شود؛ فهرست محصول‌ها جدا می‌آید
            products = data.get('products', [])
            if products is None:
                products = []
            if not isinstance(products, list):
                return jsonify({"error": "اطلاعات محصول نامعتبر است"}), 400
            product_totals = {}
            product_allocations = {}
            for item in products:
                if not isinstance(item, dict):
                    return jsonify({"error": "اطلاعات محصول نامعتبر است"}), 400
                project_id, qty = item.get('id'), item.get('qty')
                if (type(project_id) is not int or project_id <= 0 or type(qty) is not int
                        or qty <= 0 or qty > 2147483647):
                    return jsonify({"error": "شناسه و تعداد محصول باید عدد صحیح و مثبت باشند"}), 400
                has_allocations = "allocations" in item
                if has_allocations and item["allocations"] is None:
                    return jsonify({"error": "مقدار allocations نمی‌تواند null باشد؛ فهرست تخصیص معتبر بفرستید یا آن را حذف کنید"}), 400
                if (project_id in product_totals
                        and (has_allocations or project_id in product_allocations)):
                    return jsonify({"error": "برای یک محصول، تخصیص انبار فقط در یک ردیف مجاز است"}), 400
                product_totals[project_id] = product_totals.get(project_id, 0) + qty
                if product_totals[project_id] > 2147483647:
                    return jsonify({"error": "مجموع تعداد محصول بیش از حد مجاز است"}), 400
                if has_allocations:
                    product_allocations[project_id] = item["allocations"]

            if not items and not product_totals:
                return jsonify({"error": "قطعه‌ای انتخاب نشده است"}), 400
            totals = {}
            for item in items:
                if not isinstance(item, dict):
                    return jsonify({"error": "اطلاعات قطعه نامعتبر است"}), 400
                part_id, qty = item.get('id'), item.get('qty')
                if (type(part_id) is not int or part_id <= 0 or type(qty) is not int
                        or qty <= 0 or qty > 2147483647):
                    return jsonify({"error": "شناسه و تعداد قطعه باید عدد صحیح و مثبت باشند"}), 400
                totals[part_id] = totals.get(part_id, 0) + qty
                if totals[part_id] > 2147483647:
                    return jsonify({"error": "مجموع تعداد قطعه بیش از حد مجاز است"}), 400

            persian_date = get_current_jalali_date()
            current_timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                # [۰.۱۹۱] برداشت از یک انبار مشخص؛ بدون انبار، انبار پیش‌فرض استفاده می‌شود.
                warehouse_id, warehouse_error, warehouse_status = resolve_entry_warehouse(
                    cursor, data.get("warehouse_id"), ""
                )
                if warehouse_error:
                    conn.rollback()
                    return jsonify({"success": False, "error": warehouse_error}), warehouse_status
                cursor.execute("SELECT name FROM warehouses WHERE id = %s", (warehouse_id,))
                name_row = cursor.fetchone() or {}
                warehouse_name = (name_row.get('name') if isinstance(name_row, dict) else None) or ''
                # قفل ردیف‌ها به ترتیب ثابت تا بررسی و ثبت، یک تراکنش واحد باشند.
                locked = {}
                for part_id in sorted(totals):
                    cursor.execute("SELECT * FROM parts WHERE id = %s FOR UPDATE", (part_id,))
                    part = cursor.fetchone()
                    if not part:
                        conn.rollback()
                        return jsonify({"error": f"قطعه {part_id} یافت نشد"}), 404
                    locked[part_id] = part
                shortages = []
                for part_id, part in locked.items():
                    # موجودی همان انبار ملاک است، نه جمع کل انبارها
                    available = warehouse_stock.quantity_in(cursor, part_id, warehouse_id)
                    required = totals[part_id]
                    if available < required:
                        shortages.append({"id": part_id, "val": part['val'], "part_code": part['part_code'],
                                          "required": required, "in_stock": available,
                                          "missing": required - available, "warehouse": warehouse_name})
                if shortages:
                    conn.rollback()
                    return jsonify({"error": f"موجودی برخی قطعات در انبار «{warehouse_name}» کافی نیست",
                                    "status": "shortage", "shortages": shortages,
                                    "warehouse": {"id": warehouse_id, "name": warehouse_name}}), 400

                for part_id, part in locked.items():
                    qty = totals[part_id]
                    # محاسبه مقادیر قبل و بعد برای ثبت در گزارش
                    old_qty = part['quantity']
                    new_qty = old_qty - qty

                    # تولید گزارش هوشمند (شبیه بخش ورود کالا)
                    change_report = f"موجودی: {old_qty} -> {new_qty}"

                    # ترکیب توضیحات کاربر با گزارش سیستم
                    final_edit_reason = f"{user_note} | {change_report}" if user_note else change_report

                    # ثبت لاگ کامل
                    log_sql = """INSERT INTO purchase_log (
                        part_id, val, quantity_added, unit_price, vendor_name, purchase_date, 
                        reason, edit_reason, operation_type, username, watt, tolerance, package, type, 
                        storage_location, tech, usd_rate, invoice_number, part_code, timestamp,
                        list5, list6, list7, list8, list9, list10
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, 'EXIT (Project)', %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"""

                    cursor.execute(log_sql, (
                        part_id, part['val'], -qty, part['toman_price'], part['vendor_name'], 
                        persian_date,       # تاریخ شمسی
                        project_name,       # دلیل اصلی (پروژه)
                        final_edit_reason,  # دلیل اصلاح (شامل توضیحات کاربر + تغییر موجودی)
                        username, part['watt'], part['tolerance'], part['package'], part['type'],
                        part['storage_location'], part['tech'], part['usd_rate'], part['invoice_number'], 
                        part['part_code'], 
                        current_timestamp,  # زمان دقیق
                        part['list5'], part['list6'], part['list7'], part['list8'], part['list9'], part['list10']
                    ))
                    # [۰.۱۹۱] کسر از انبار انتخاب‌شده، وصل به همین سند تاریخچه + بازمحاسبهٔ جمع کل
                    _, stock_error, stock_status = warehouse_stock.apply_change(
                        cursor, part_id, warehouse_id, -qty, 'out',
                        reference=project_name, username=username, note=final_edit_reason,
                        created_at=current_timestamp, log_id=cursor.lastrowid,
                    )
                    if stock_error:
                        conn.rollback()
                        return jsonify({"error": stock_error}), stock_status
                    cursor.execute("UPDATE parts SET last_modified_by = %s WHERE id = %s", (username, part_id))
                    new_qty = warehouse_stock.sync_total(cursor, part_id)

                # [۰.۱۹۹] خروج محصول: اول کسری همه بررسی می‌شود، بعد هیچ/همه ثبت می‌شود
                product_shortages = []
                for project_id in sorted(product_totals):
                    cursor.execute("SELECT id, code, name FROM projects WHERE id=%s", (project_id,))
                    project = cursor.fetchone()
                    if not project:
                        conn.rollback()
                        return jsonify({"error": f"محصول {project_id} یافت نشد"}), 404
                    required = product_totals[project_id]
                    # تخصیص صریح چند انبار، ملاک موجودی همان انبار انتخاب‌شده نیست.
                    # اعتبارسنجی هر انبار در issue_allocations و در همین تراکنش انجام می‌شود.
                    if project_id not in product_allocations:
                        available = product_stock_core.warehouse_quantity(cursor, project_id, warehouse_id)
                        if available < required:
                            product_shortages.append({
                                "kind": "product", "id": project_id, "name": project.get('name') or "",
                                "part_code": project.get('code') or "", "required": required,
                                "in_stock": available, "missing": required - available,
                                "warehouse": warehouse_name,
                            })
                if product_shortages:
                    conn.rollback()
                    return jsonify({"error": f"موجودی برخی محصول‌ها در انبار «{warehouse_name}» کافی نیست",
                                    "status": "shortage", "shortages": product_shortages,
                                    "warehouse": {"id": warehouse_id, "name": warehouse_name}}), 400

                issued_products = []
                for project_id in sorted(product_totals):
                    if project_id in product_allocations:
                        result, issue_error, issue_status = product_stock_core.issue_allocations(
                            cursor, project_id, product_totals[project_id],
                            product_allocations[project_id], f"{project_name}", username,
                            warehouse_id=warehouse_id,
                        )
                    else:
                        result, issue_error, issue_status = product_stock_core.issue(
                            cursor, project_id, product_totals[project_id],
                            f"{project_name}", username,
                            warehouse_id=warehouse_id, warehouse_name=warehouse_name,
                        )
                    if issue_error:
                        conn.rollback()
                        return jsonify({"error": issue_error}), issue_status
                    issued_products.append({"id": project_id, **result})
                conn.commit()
                return jsonify({"success": True, "products": issued_products})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close(); conn.close()
        except Exception:
            app.logger.exception('خطا در ثبت برداشت قطعه')
            return jsonify({"error": "خطای داخلی سرور هنگام ثبت برداشت رخ داد."}), 500
    # ------------------------------------------------------------------------------
    # حذف قطعه: پاک کردن یک قطعه از لیست + ثبت دقیق در تاریخچه با زمان سرور
    # ------------------------------------------------------------------------------
    # ------------------------------------------------------------------------------
    # حذف قطعه: پاک کردن یک قطعه از لیست + ثبت دقیق در تاریخچه با زمان سرور
    # ------------------------------------------------------------------------------

    @app.route('/api/delete/<int:id>', methods=['DELETE'])
    def delete_part(id: int):
        # تلاش برای دریافت نام کاربر از پارامترهای URL (چون متد DELETE بدنه ندارد)
        username = current_username()

        # زمان دقیق برای ثبت در لاگ
        now_dt = datetime.now()
        current_timestamp = now_dt.strftime("%Y-%m-%d %H:%M:%S")

        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            conn.start_transaction()
            cursor.execute("SELECT * FROM parts WHERE id=%s FOR UPDATE", (id,))
            part = cursor.fetchone()

            if part:
                # حفاظت از یکپارچگی BOM: قطعهٔ درگیر در پروژه‌ها نباید بی‌سروصدا حذف شود
                cursor.execute(
                    "SELECT DISTINCT p.name FROM project_bom pb JOIN projects p ON p.id = pb.project_id "
                    "WHERE pb.part_id = %s ORDER BY p.name LIMIT 6",
                    (id,),
                )
                used_in = [r['name'] for r in cursor.fetchall()]
                if used_in:
                    conn.rollback()
                    shown = used_in[:5]
                    extra = len(used_in) > 5
                    names = "، ".join(shown)
                    if len(shown) == 1:
                        msg = f"این قطعه در پروژهٔ «{names}» استفاده شده است؛ ابتدا آن را از BOM پروژه بردارید."
                    elif extra:
                        msg = f"این قطعه در پروژه‌های «{names}» و پروژه‌های دیگر استفاده شده است؛ ابتدا آن را از BOM پروژه‌ها بردارید."
                    else:
                        msg = f"این قطعه در پروژه‌های «{names}» استفاده شده است؛ ابتدا آن را از BOM پروژه‌ها بردارید."
                    return jsonify({
                        "error": msg,
                        "projects": shown,
                    }), 409

                # ثبت عملیات حذف در جدول لاگ با تمام جزئیات
                log_sql = """
                    INSERT INTO purchase_log (
                        part_id, val, quantity_added, unit_price, vendor_name, purchase_date, 
                        reason, edit_reason, operation_type, username, watt, tolerance, package, type, 
                        storage_location, tech, usd_rate, invoice_number, part_code, timestamp,
                        list5, list6, list7, list8, list9, list10
                    ) VALUES (%s, %s, 0, %s, %s, %s, %s, %s, 'DELETE', %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """

                params = (
                    id, part['val'], part['toman_price'], part['vendor_name'], part['buy_date'],
                    'حذف قطعه از انبار',
                    '',
                    username, part['watt'], part['tolerance'], part['package'], part['type'],
                    part['storage_location'], part['tech'], part['usd_rate'], part['invoice_number'], 
                    part['part_code'], current_timestamp,
                    part['list5'], part['list6'], part['list7'], part['list8'], part['list9'], part['list10']
                )

                cursor.execute(log_sql, params)

            cursor.execute('DELETE FROM parts WHERE id = %s', (id,))
            conn.commit()
            return jsonify({"success": True})
        except Exception:
            conn.rollback()
            app.logger.exception('خطا در حذف قطعه')
            return jsonify({"error": "خطای داخلی سرور هنگام حذف قطعه رخ داد."}), 500
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # [بخش: مدیریت مخاطبین (Contacts)]
    # ------------------------------------------------------------------------------

    # ------------------------------------------------------------------------------
    # لیست مخاطبین: دریافت اطلاعات تمامی تامین‌کنندگان ثبت شده
    # ------------------------------------------------------------------------------

    @app.route('/api/log', methods=['GET'])
    def get_log():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            if request.args.get('paged') != '1':
                cursor.execute('SELECT * FROM purchase_log ORDER BY timestamp DESC, log_id DESC')
                rows = cursor.fetchall()
                for row in rows:
                    if row.get('timestamp'):
                        row['timestamp'] = str(row['timestamp'])
                return jsonify(rows)

            try:
                limit, offset = parse_pagination(request.args.get('limit'), request.args.get('offset'))
                after_id = parse_after_id(request.args.get('after_id'))
                include_counts = parse_include_counts(request.args.get('include_counts'), after_id)
            except ValueError as exc:
                return jsonify({"error": str(exc)}), 400

            total = None
            if include_counts:
                cursor.execute('SELECT COUNT(*) AS cnt FROM purchase_log')
                total = _read_count(cursor.fetchone())

            if after_id is not None:
                cursor.execute(
                    'SELECT * FROM purchase_log WHERE log_id < %s ORDER BY log_id DESC LIMIT %s',
                    (after_id, limit + 1),
                )
                effective_offset = 0
            else:
                cursor.execute(
                    'SELECT * FROM purchase_log ORDER BY log_id DESC LIMIT %s OFFSET %s',
                    (limit + 1, offset),
                )
                effective_offset = offset

            fetched = cursor.fetchall()
            has_more = len(fetched) > limit
            items = fetched[:limit]
            for row in items:
                if row.get('timestamp'):
                    row['timestamp'] = str(row['timestamp'])
            next_cursor = items[-1]['log_id'] if has_more and items else None

            return jsonify({
                "items": items,
                "total": total,
                "limit": limit,
                "offset": effective_offset,
                "has_more": has_more,
                "next_cursor": next_cursor,
            })
        finally:
            cursor.close()
            conn.close()

    # ------------------------------------------------------------------------------
    # آمار انبار: محاسبه ارزش سرمایه، قیمت زنده دلار و لیست کسری‌ها
    # ------------------------------------------------------------------------------

    @app.route('/api/usd/quotes', methods=['GET'])
    def get_usd_quotes():
        # شروع غیرمسدودکننده و مستقل؛ به درخواست‌کننده فقط وضعیت لحظه‌ای برمی‌گردد.
        services.PUBLIC_USD_QUOTES.start_if_due()
        snapshot = services.PUBLIC_USD_QUOTES.snapshot()
        snapshot['auto_fetch'] = services.auto_fetch_enabled()  # برای همگام‌سازی کلید در دیالوگ
        return jsonify(snapshot)

    # ------------------------------------------------------------------------------
    # کلید «دریافت خودکار نرخ از اینترنت» (حالت آفلاین کامل)؛ ذخیره در دیتابیس
    # ------------------------------------------------------------------------------
    @app.route('/api/usd/auto_fetch', methods=['POST'])
    def set_usd_auto_fetch():
        payload = request.get_json(silent=True)
        enabled = payload.get('enabled') if isinstance(payload, dict) else None
        if not isinstance(enabled, bool):
            return jsonify({'error': 'مقدار enabled باید true یا false باشد'}), 400
        if not services.set_auto_fetch(enabled):
            return jsonify({'error': 'ذخیره وضعیت دریافت خودکار ممکن نشد'}), 500
        return jsonify({'enabled': enabled}), 200

    @app.route('/api/usd/retry', methods=['POST'])
    def retry_usd_source():
        payload = request.get_json(silent=True)
        name = payload.get('source') if isinstance(payload, dict) else None
        if not isinstance(name, str) or name not in services.PUBLIC_USD_QUOTES.names:
            return jsonify({'error': 'منبع نرخ نامعتبر است'}), 400
        result = services.PUBLIC_USD_QUOTES.manual_retry(name)
        return jsonify(result), 200 if result['started'] else 429

    @app.route('/api/usd/status', methods=['GET'])
    def get_usd_status():
        # فقط تصویری از آخرین وضعیت؛ بدون اتصال به اینترنت یا اجرای آمار انبار.
        cache = services.USD_CACHE
        return jsonify({"live_usd_price": cache.get("price", 0),
                        "usd_status": cache.get("status", "init"),
                        "usd_date": cache.get("date_str", ""),
                        "usd_updated_at": cache.get("updated_at", 0),
                        "usd_auto_fetch": services.auto_fetch_enabled()})

    # ------------------------------------------------------------------------------
    # [۰.۲۰۵] بررسی زندهٔ کد قطعه هنگام تایپ
    # صاحب پروژه: «کد هر قطعه باید در حال تایپ بررسی بشه، اگر تعداد رقم‌ها یا تکراری
    # بودن ایراد داشت قرمز بشه و زیر متن توضیح بنویسد، اگر اوکی بود سبز بشه.»
    # این مسیر چیزی نمی‌نویسد؛ فقط همان قواعد ذخیره (part_codes) را گزارش می‌کند.
    # خروجی: {status: empty|invalid|duplicate|ok, message, code}
    # ------------------------------------------------------------------------------

    @app.route('/api/parts/code-check', methods=['GET'])
    def check_part_code() -> Response:
        raw_code = request.args.get("code", "")
        raw_part_id = request.args.get("part_id") or ""
        part_type = request.args.get("type") or ""
        part_id = None
        if raw_part_id:
            try:
                part_id = int(raw_part_id)
            except (TypeError, ValueError):
                return jsonify({"status": "invalid", "message": "شناسهٔ قطعه نامعتبر است.", "code": ""}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            old_code = ""
            if part_id:
                cursor.execute("SELECT part_code FROM parts WHERE id = %s", (part_id,))
                row = cursor.fetchone()
                old_code = (row or {}).get("part_code") or ""
            cursor.execute("SELECT `value` FROM app_config WHERE `key` = 'component_config'")
            config_row = cursor.fetchone()
            component_config = {}
            if config_row and config_row.get("value"):
                try:
                    component_config = json.loads(config_row["value"])
                except (TypeError, ValueError):
                    component_config = {}
            prefix = (component_config.get(part_type) or {}).get("prefix") or "PRT"

            submitted = "".join(ch for ch in str(raw_code) if not ch.isspace())
            if not submitted:
                return jsonify({"status": "empty", "message": "خالی بگذارید تا برنامه خودش کد بعدی این دسته را بسازد.", "code": ""})
            code, error, status = resolve_part_code(cursor, raw_code, prefix, part_id=part_id, old_code=old_code)
            if error and status == 409:
                return jsonify({"status": "duplicate", "message": error, "code": ""})
            if error:
                return jsonify({"status": "invalid", "message": error, "code": ""})
            if not code:
                # کد همان کد قبلیِ همین قطعه است؛ عوض نمی‌شود ولی معتبر است
                return jsonify({"status": "ok", "message": "همان کد فعلی این قطعه است.", "code": old_code or submitted.upper()})
            return jsonify({"status": "ok", "message": "این کد آزاد است.", "code": code})
        finally:
            cursor.close()
            conn.close()

    @app.route('/api/inventory/stats', methods=['GET'])
    def get_inventory_stats():
        try:
            manual_raw = request.args.get("manual_usd")
            if manual_raw is not None:
                try:
                    manual_price = float(manual_raw)
                except ValueError:
                    return jsonify({"error": "نرخ دستی نامعتبر است"}), 400
                if not math.isfinite(manual_price) or not 0 < manual_price <= 1_000_000_000:
                    return jsonify({"error": "نرخ دستی نامعتبر است"}), 400
                daily_usd_price = manual_price
            else:
                daily_usd_price = (services._use_saved_usd_price() if request.args.get("cached") == "1"
                                   else services.fetch_daily_usd_price())
            calculation_usd_price = daily_usd_price if daily_usd_price > 0 else 100
            usd_date = services.USD_CACHE.get("date_str", "")
            # وضعیت نرخ دلار برای نمایش کنار قیمت در رابط کاربری:
            # online = نرخ تازه گرفته شد | offline_db/offline = قیمت ذخیره‌شده | init = چیزی نداریم
            usd_status = services.USD_CACHE.get("status", "init")
            usd_updated_at = services.USD_CACHE.get("updated_at", 0)
            usd_error_code = services.USD_CACHE.get("error_code", "")

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                cursor.execute("SELECT id, val, quantity, toman_price, usd_rate, min_quantity, type, package, storage_location, watt, tolerance, tech, vendor_name, purchase_links, invoice_number, part_code, part_description, reason, buy_date FROM parts")
                rows = cursor.fetchall()
                total_items = len(rows); total_quantity = 0; total_value_toman_calculated = 0.0; total_value_usd_live = 0.0; shortages = []; categories = {}
                # [۰.۲۰۴] ارزش یک عدد از هر قطعه، برای حساب کردن ارزش هر انبار از part_stock
                part_meta = {}
                for row in rows:
                    q = row['quantity'] or 0; p = row['toman_price'] or 0.0; u = row['usd_rate'] or 0.0; min_q = row['min_quantity'] or 0; cat = row['type'] or 'Uncategorized'
                    total_quantity += q
                    if u > 0: value_per_unit = (p / u) * calculation_usd_price
                    else: value_per_unit = float(p)
                    current_part_value_toman = value_per_unit * q
                    part_meta[row['id']] = {'value': value_per_unit, 'type': cat}
                    total_value_toman_calculated += current_part_value_toman
                    # صفرِ صریح یعنی هشدار سفارش برای این قطعه خاموش است.
                    # مقدار NULL قدیمی همچنان رفتار قبلی را دارد.
                    if row['min_quantity'] != 0 and q <= min_q:
                        links = []
                        try: 
                            if row['purchase_links']: links = json.loads(row['purchase_links'])
                        except (ValueError, TypeError):
                            return jsonify({'error': 'لینک خرید قطعه در فهرست کسری نامعتبر است؛ مشخصات قطعه را بررسی کنید.', 'code': 'INVALID_PURCHASE_LINKS'}), 422
                        shortages.append({"id": row['id'], "val": row['val'], "pkg": row['package'], "qty": q, "min": row['min_quantity'] if row['min_quantity'] is None else min_q, "loc": row['storage_location'], "type": row['type'], "watt": row['watt'], "tolerance": row['tolerance'], "tech": row['tech'], "vendor": row['vendor_name'], "links": links, "invoice_number": row['invoice_number'], "part_code": row['part_code'], "toman_price": row['toman_price'], "usd_rate": row['usd_rate'], "part_description": row['part_description'], "reason": row['reason'], "buy_date": row['buy_date']})
                    if cat not in categories: categories[cat] = {"count": 0, "value": 0}
                    categories[cat]["count"] += q; categories[cat]["value"] += current_part_value_toman
                total_value_usd_live = total_value_toman_calculated / calculation_usd_price
                shortages.sort(key=lambda x: x['qty'])
                # [۰.۲۰۴] دارایی هر انبار جدا: منبع اعداد part_stock است، نه جمع parts.quantity
                warehouses, allocated_quantity = warehouse_stock.asset_summary(cursor, part_meta)
                total_value_toman = int(total_value_toman_calculated)
                for item in warehouses:
                    item["value_toman"] = int(item["value_toman"])
                    for bucket in item["categories"].values():
                        bucket["value"] = int(bucket["value"])
                unallocated_quantity = max(0, int(total_quantity) - int(allocated_quantity))
                unallocated_value = total_value_toman - sum(item["value_toman"] for item in warehouses)
                if unallocated_quantity == 0 and warehouses and unallocated_value:
                    # اختلافِ زیر یک تومان که از بریدن اعشار می‌آید در بزرگ‌ترین انبار جمع می‌شود
                    # تا جمع انبارها دقیقاً همان عدد کل صفحه باشد (کاربر اعداد را با هم جمع می‌زند)
                    biggest = max(warehouses, key=lambda w: w["value_toman"])
                    biggest["value_toman"] += unallocated_value
                    unallocated_value = 0
                for item in warehouses:
                    item["value_usd"] = round(item["value_toman"] / calculation_usd_price, 2) if calculation_usd_price > 0 else 0.0
                    item["share_percent"] = round((item["value_toman"] / total_value_toman) * 100, 1) if total_value_toman > 0 else 0.0
                return jsonify({"total_items": total_items, "total_quantity": total_quantity, "total_value_toman": total_value_toman, "total_value_usd_live": round(total_value_usd_live, 2), "live_usd_price": daily_usd_price, "usd_date": usd_date, "usd_status": usd_status, "usd_updated_at": usd_updated_at, "usd_error_code": usd_error_code, "shortages": shortages, "categories": categories, "warehouses": warehouses, "allocated_quantity": allocated_quantity, "unallocated_quantity": unallocated_quantity, "unallocated_value": max(0, unallocated_value)})
            finally:
                cursor.close()
                conn.close()
        except Exception:
            app.logger.exception('خطا در محاسبه آمار انبار')
            return jsonify({"error": "خطای داخلی سرور هنگام محاسبه آمار انبار رخ داد."}), 500

    # ------------------------------------------------------------------------------
    # حذف لاگ: حذف فیزیکی رکورد تراکنش و واگردانی موجودی انبار
    # ------------------------------------------------------------------------------

    @app.route('/api/log/delete/<int:log_id>', methods=['DELETE'])
    def delete_log_entry(log_id: int) -> Response:
        try:
            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute("SELECT * FROM purchase_log WHERE log_id = %s FOR UPDATE", (log_id,))
                log = cursor.fetchone()
                if not log:
                    conn.rollback()
                    return jsonify({"ok": False, "error": "گزارش پیدا نشد"}), 404
                cursor.execute("SELECT quantity FROM parts WHERE id = %s FOR UPDATE", (log['part_id'],))
                part = cursor.fetchone()
                if part and (part['quantity'] or 0) - log['quantity_added'] < 0:
                    conn.rollback()
                    return jsonify({"ok": False, "error": "حذف این گزارش موجودی قطعه را منفی می‌کند؛ ابتدا برداشت‌های مرتبط را بررسی کنید."}), 400
                # [۰.۱۹۱] واگردانی در همان انباری که سند در آن ثبت شده بود
                move_warehouse, logged_quantity = warehouse_stock.log_moves(cursor, log_id)
                actor = current_username()
                if move_warehouse and logged_quantity:
                    _, stock_error, stock_status = warehouse_stock.apply_change(
                        cursor, log['part_id'], move_warehouse, -logged_quantity, 'reversal',
                        reference=f"log:{log_id}", username=actor, note='حذف سند تاریخچه',
                        created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    )
                    if stock_error:
                        conn.rollback()
                        return jsonify({"ok": False, "error": stock_error}), stock_status
                    warehouse_stock.sync_total(cursor, log['part_id'])
                else:
                    # سندهای قدیمی (پیش از چند انباره شدن) سند انباری ندارند
                    cursor.execute("UPDATE parts SET quantity = quantity - %s WHERE id = %s", (log['quantity_added'], log['part_id']))
                cursor.execute("DELETE FROM purchase_log WHERE log_id = %s", (log_id,))
                conn.commit()
                return jsonify({"ok": True})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
                conn.close()
        except Exception:
            app.logger.exception('خطا در حذف گزارش')
            return jsonify({"error": "خطای داخلی سرور هنگام حذف گزارش رخ داد."}), 500

    # ویرایش گزارش و تغییر موجودی در یک تراکنش
    @app.route('/api/log/update', methods=['POST'])
    def update_log_entry() -> Response:
        try:
            data = request.get_json(silent=True) or {}
            log_id = data.get('log_id')
            try:
                log_id = _strict_int(log_id, "شناسه گزارش", minimum=1)
                new_qty = _strict_int(data.get('quantity_added', 0), "تعداد واردشده")
            except ValueError as exc:
                return jsonify({"ok": False, "error": str(exc)}), 400
            new_reason = data.get('reason', '')
            edit_note = data.get('edit_reason', '')

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute("SELECT * FROM purchase_log WHERE log_id = %s FOR UPDATE", (log_id,))
                old_log = cursor.fetchone()
                if not old_log:
                    conn.rollback()
                    return jsonify({"ok": False, "error": "گزارش پیدا نشد"}), 404
                diff = new_qty - int(old_log['quantity_added'])
                cursor.execute("SELECT quantity FROM parts WHERE id = %s FOR UPDATE", (old_log['part_id'],))
                part = cursor.fetchone()
                if part and (part['quantity'] or 0) + diff < 0:
                    conn.rollback()
                    return jsonify({"ok": False, "error": "این تغییر موجودی قطعه را منفی می‌کند؛ ابتدا برداشت‌های مرتبط را بررسی کنید."}), 400
                # [۰.۱۹۱] اختلاف در همان انباری که سند در آن ثبت شده بود اعمال می‌شود
                move_warehouse, _ = warehouse_stock.log_moves(cursor, log_id)
                if move_warehouse and diff:
                    _, stock_error, stock_status = warehouse_stock.apply_change(
                        cursor, old_log['part_id'], move_warehouse, diff, 'adjust',
                        reference=f"log:{log_id}", username=current_username(), note='اصلاح سند تاریخچه',
                        created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    )
                    if stock_error:
                        conn.rollback()
                        return jsonify({"ok": False, "error": stock_error}), stock_status
                    warehouse_stock.sync_total(cursor, old_log['part_id'])
                elif diff:
                    cursor.execute("UPDATE parts SET quantity = quantity + %s WHERE id = %s", (diff, old_log['part_id']))
                cursor.execute(
                    "UPDATE purchase_log SET quantity_added = %s, reason = %s, edit_reason = %s WHERE log_id = %s",
                    (new_qty, new_reason, edit_note, log_id)
                )
                conn.commit()
                return jsonify({"ok": True})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
                conn.close()
        except Exception:
            app.logger.exception('خطا در ویرایش گزارش')
            return jsonify({"error": "خطای داخلی سرور هنگام ویرایش گزارش رخ داد."}), 500

    # ------------------------------------------------------------------------------
    # تنظیمات سرور: خواندن و نوشتن فایل server_config.json
    # ------------------------------------------------------------------------------
