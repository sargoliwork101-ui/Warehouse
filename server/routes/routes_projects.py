# ==============================================================================
# نسخه: 0.131
# فایل: routes_projects.py
# تهیه کننده: ------
# توضیحات کلی فایل:
# ماژول پروژه‌ها و BOM: تعریف، جزئیات، کسر گروهی و تکثیر پروژه.
# این فایل بخشی از routes.py است که برای خوانایی به فایل جداگانه منتقل شده؛
# منطق هیچ اندپوینتی تغییر نکرده و فقط محل تعریف آن‌ها جدا شده است.
# اتصال با register_routes در routes.py انجام می‌شود.
# ==============================================================================


import json
import math
import time
from flask import jsonify, request, send_file
import server.core.warehouse_stock as warehouse_stock
from server.core import usd_sources as usd_services
from server.core.warehouses import resolve_entry_warehouse
from server.core.purchase_excel import build_purchase_xlsx

import server.core.database as database
from server.core.project_codes import resolve_project_code
from server.core.project_categories import (
    DEFAULT_PROJECT_CATEGORY,
    category_prefix,
    load_project_config,
    parse_attributes,
    resolve_category_project_code,
    validate_attributes,
)
from server.core.project_rollup import compute_project_costs, validate_components
from server.core import product_stock
from server.core.product_stock import add_receipt, breakdown as product_breakdown, list_moves, load_stock, project_stock
from server.routes.routes_common import current_username, get_current_jalali_date


def _valid_project_usd_rate(value):
    """نرخ دلار معتبر؛ صفر به معنای «نرخ در دسترس نیست» است، نه نرخ ساختگی ۱۰۰."""
    try:
        rate = float(str(value).replace(',', ''))
    except (TypeError, ValueError):
        return None
    if not math.isfinite(rate) or rate <= 0 or rate > 1_000_000_000:
        return None
    return rate


def _project_search_usd_rate(cursor, raw_rate=None):
    """نرخ را فقط از ورودی معتبر یا کش/آخرین نرخ ذخیره‌شدهٔ سرور می‌خواند.

    جست‌وجوی صفحهٔ ورود نباید با هر کلیدواژه به اینترنت متصل شود. اگر نرخ واقعی
    موجود نباشد، قیمت تومانی را `None` برمی‌گردانیم تا رابط کاربری منتظر بماند.
    """
    if raw_rate not in (None, ''):
        rate = _valid_project_usd_rate(raw_rate)
        if rate is None:
            return 0, 'نرخ دلار نامعتبر است؛ یک عدد مثبت وارد کنید.'
        return rate, None

    cached_rate = _valid_project_usd_rate(usd_services.USD_CACHE.get('price') or 0)
    if cached_rate:
        return cached_rate, None

    # همان `last_usd_info` که سرویس نرخ دلار ذخیره می‌کند؛ بدون اتصال شبکه و بدون
    # تغییر نرخ تاریخی خرید قطعات.
    cursor.execute("SELECT `value` FROM app_config WHERE `key` = %s", ('last_usd_info',))
    row = cursor.fetchone() or {}
    raw_value = row.get('value') if isinstance(row, dict) else None
    try:
        saved = json.loads(raw_value or '{}')
    except (TypeError, ValueError, json.JSONDecodeError):
        saved = {}
    rate = _valid_project_usd_rate((saved or {}).get('price') or 0)
    return rate or 0, None


def register_projects_routes(app, server_state):
    # [۰.۱۸۹] انبار محصول: ثبت دستی ورود محصول به انبار + سابقهٔ حرکات + فهرست موجودی
    @app.route('/api/projects/<int:project_id>/stock_in', methods=['POST'])
    def product_stock_in(project_id):
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            # [۰.۱۹۷] انبار روی سند ثبت می‌شود (موجودی محصول هنوز کل است؛ تفکیک انبار در فاز ۲)
            warehouse_id, warehouse_error, warehouse_status = resolve_entry_warehouse(
                cursor, data.get("warehouse_id"), ""
            )
            if warehouse_error:
                conn.rollback()
                return jsonify({"success": False, "error": warehouse_error}), warehouse_status
            cursor.execute("SELECT name FROM warehouses WHERE id=%s", (warehouse_id,))
            warehouse_row = cursor.fetchone() or {}
            warehouse_name = (warehouse_row.get("name") if isinstance(warehouse_row, dict) else None) or ""
            # نام انبار فقط وقتی روی سند می‌آید که کاربر خودش انبار را انتخاب کرده باشد؛
            # ثبت‌های قبلی (بدون انبار) متن سندشان دست‌نخورده می‌ماند.
            note_warehouse = warehouse_name if data.get("warehouse_id") not in (None, "") else ""
            result, error, status = add_receipt(
                cursor, project_id, data.get("quantity"), data.get("note"), current_username(),
                warehouse_name=note_warehouse, warehouse_id=warehouse_id,
            )
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()
            return jsonify({"success": True, **result, "warehouse": {"id": warehouse_id, "name": warehouse_name}})
        except Exception as exc:  # noqa: BLE001 - پیام فارسی برای کاربر
            try:
                conn.rollback()
            except Exception:
                pass
            print("Product stock error:", exc)
            return jsonify({"success": False, "error": "ثبت ورود محصول انجام نشد؛ دوباره تلاش کنید."}), 500
        finally:
            cursor.close(); conn.close()

    @app.route('/api/projects/search', methods=['GET'])
    def search_projects():
        """جست‌وجوی پروژه + بهای لحظه‌ای هر عدد، برای همان صفحهٔ ورود قطعه.

        قیمت از BOM فعلی سرور (`compute_project_costs`) ساخته می‌شود؛ عکس
        `projects.total_price_usd` و محاسبهٔ مرورگر مبنای نمایش نیست.
        """
        query = str(request.args.get("q") or "").strip()
        try:
            limit = int(request.args.get("limit") or 12)
        except (TypeError, ValueError):
            limit = 12
        limit = max(1, min(limit, 50))
        if not query:
            return jsonify([])
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            usd_rate, rate_error = _project_search_usd_rate(cursor, request.args.get('usd_rate'))
            if rate_error:
                return jsonify({'error': rate_error}), 400
            like = f"%{query}%"
            cursor.execute(
                "SELECT p.id, p.name, p.code, p.description, COALESCE(ps.quantity, 0) AS quantity "
                "FROM projects p LEFT JOIN product_stock ps ON ps.project_id = p.id "
                "WHERE p.name LIKE %s OR UPPER(COALESCE(p.code, '')) LIKE UPPER(%s) "
                "ORDER BY (UPPER(COALESCE(p.code, '')) = UPPER(%s)) DESC, p.name ASC "
                "LIMIT %s",
                (like, like, query, limit),
            )
            rows = cursor.fetchall() or []
            live_costs = compute_project_costs(cursor)
            result = []
            for row in rows:
                project_id = int(row['id'])
                live = live_costs.get(project_id, {})
                unit_usd = round(float(live.get('unit_usd', 0.0)), 6)
                # تبدیل تومان هم در سرور انجام می‌شود. نبود نرخ واقعی، عدد ساختگی
                # نمی‌سازد و رابط کاربری متن انتظار را نشان می‌دهد.
                unit_toman = round(unit_usd * usd_rate, 2) if usd_rate > 0 else None
                result.append({
                    'id': project_id,
                    'name': row.get('name') or '',
                    'code': row.get('code') or '',
                    'description': row.get('description') or '',
                    'has_code': bool(row.get('code')),
                    'quantity': int(row.get('quantity') or 0),
                    'parts_usd_live': round(float(live.get('parts_usd', 0.0)), 6),
                    'costs_usd_live': round(float(live.get('costs_usd', 0.0)), 6),
                    'subprojects_usd_live': round(float(live.get('subprojects_usd', 0.0)), 6),
                    'unit_cost_usd_live': unit_usd,
                    'unit_cost_toman_live': unit_toman,
                    'usd_rate': round(usd_rate, 2) if usd_rate > 0 else None,
                })
            return jsonify(result)
        finally:
            cursor.close(); conn.close()

    @app.route('/api/projects/<int:project_id>/stock_breakdown', methods=['GET'])
    def product_stock_breakdown(project_id):
        """[۰.۱۹۸] موجودی یک محصول در هر انبار؛ مبنای پاپ‌آپ «جمع کل + سهم هر انبار»."""
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT id FROM projects WHERE id=%s", (project_id,))
            if not cursor.fetchone():
                return jsonify({"error": "پروژه یافت نشد"}), 404
            return jsonify(product_breakdown(cursor, project_id))
        finally:
            cursor.close(); conn.close()

    @app.route('/api/projects/<int:project_id>/stock_moves', methods=['GET'])
    def product_stock_moves(project_id):
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT id FROM projects WHERE id=%s", (project_id,))
            if not cursor.fetchone():
                return jsonify({"error": "پروژه یافت نشد"}), 404
            return jsonify(list_moves(cursor, project_id))
        finally:
            cursor.close(); conn.close()

    @app.route('/api/products/stock', methods=['GET'])
    def products_stock():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            # [۰.۱۹۹] موجودی هر انبار هم برگردانده می‌شود تا پنل برداشت بداند از کدام انبار
            # چند عدد قابل خروج است (بدون پارامتر، عدد کل مثل قبل برمی‌گردد).
            warehouse_id = request.args.get("warehouse_id")
            try:
                warehouse_id = int(warehouse_id) if warehouse_id not in (None, "") else None
            except (TypeError, ValueError):
                warehouse_id = None
            cursor.execute("SELECT id, code, name FROM projects WHERE code IS NOT NULL ORDER BY name")
            projects = cursor.fetchall() or []
            stock = load_stock(cursor)
            live_costs = compute_project_costs(cursor)
            rows = []
            for row in projects:
                pid = int(row["id"])
                rows.append({
                    "project_id": pid,
                    "id": pid,
                    "code": row.get("code") or "",
                    "name": row.get("name") or "",
                    "stock_quantity": int(stock.get(pid, 0)),
                    "warehouse_quantity": (
                        int(product_stock.warehouse_quantity(cursor, pid, warehouse_id)) if warehouse_id else None
                    ),
                    "unit_usd": round(float(live_costs.get(pid, {}).get("unit_usd", 0.0)), 6),
                })
            return jsonify(rows)
        finally:
            cursor.close(); conn.close()

    @app.route('/api/projects/purchase-xlsx', methods=['POST'])
    def purchase_xlsx():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({'error': 'داده فایل نامعتبر است'}), 400
        try:
            result = build_purchase_xlsx(data.get('rows'))
        except (ValueError, OverflowError):
            return jsonify({'error': 'داده فایل نامعتبر است'}), 400
        response = send_file(result, mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', as_attachment=True, download_name='purchase-list.xlsx')
        response.headers['Cache-Control'] = 'no-store'
        return response

    @app.route('/api/projects', methods=['GET'])
    def get_projects():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            # [۰.۱۸۵] علاوه بر عکس ذخیره‌شده، مبلغ «لحظه‌ای» هم حساب می‌شود تا کارت پروژه
            # با مبلغ داخل پروژه یکی باشد: (قیمت فعلی قطعات + هزینه‌های جانبی) × تعداد تولید.
            # [۰.۱۸۶] دو عدد «یک عدد محصول» هم برگردانده می‌شود: parts_usd_live و unit_cost_usd_live.
            # قیمت هر قطعه همان است که در صفحهٔ پروژه استفاده می‌شود: toman_price / usd_rate
            # [۰.۱۸۸] بهای هر عدد حالا زیرپروژه‌ها را هم شامل می‌شود (از خود همان پروژه‌ها خوانده می‌شود).
            cursor.execute("""
                SELECT p.*,
                (SELECT COUNT(*) FROM project_bom WHERE project_id = p.id) as bom_count
                FROM projects p
                ORDER BY last_modified DESC
            """)
            rows = cursor.fetchall()
            live_costs = compute_project_costs(cursor)
            # [۰.۱۸۹] موجودی انبار محصول (فقط از سندهایی که خود کاربر ثبت کرده است)
            stock = load_stock(cursor)
            for r in rows:
                r['category'] = r.get('category') or DEFAULT_PROJECT_CATEGORY
                r['attributes'] = parse_attributes(r.get('attributes'))
                if r.get('last_modified'): r['last_modified'] = str(r['last_modified'])
                if r.get('created_at'): r['created_at'] = str(r['created_at'])
                production_count = int(r.get('production_count') or 1)
                r['production_count'] = production_count
                # [۰.۱۸۶] کارت دو هزینهٔ «یک عدد محصول» را می‌دهد: قطعات، و تمام‌شده (با جانبی و زیرپروژه).
                # این دو در تعداد تولید ضرب نمی‌شوند؛ total_price_usd_live مثل قبل جمع پارت است.
                live = live_costs.get(int(r['id']), {})
                r['parts_usd_live'] = round(float(live.get('parts_usd', 0.0)), 6)
                r['costs_usd_live'] = round(float(live.get('costs_usd', 0.0)), 6)
                r['subprojects_usd_live'] = round(float(live.get('subprojects_usd', 0.0)), 6)
                r['unit_cost_usd_live'] = round(float(live.get('unit_usd', 0.0)), 6)
                r['total_price_usd_live'] = round(r['unit_cost_usd_live'] * production_count, 6)
                r['stock_quantity'] = int(stock.get(int(r['id']), 0))
            return jsonify(rows)
        finally:
            cursor.close(); conn.close()

    # 2. ذخیره پروژه (ایجاد یا ویرایش نام و توضیحات)

    @app.route('/api/projects/save', methods=['POST'])
    def save_project():
        try:
            d = request.get_json(silent=True)
            if not isinstance(d, dict):
                return jsonify({"success": False, "error": "دادهٔ پروژه نامعتبر است", "field": "project"}), 400
            p_id = d.get('id')
            name = d.get('name')
            desc = d.get('description', '') or ''
            if not name:
                return jsonify({"error": "نام پروژه الزامی است", "field": "name"}), 400

            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                existing = None
                if p_id:
                    cursor.execute("SELECT * FROM projects WHERE id=%s", (p_id,))
                    existing = cursor.fetchone()
                    if not existing:
                        conn.rollback()
                        return jsonify({"success": False, "error": "پروژه یافت نشد", "field": "id"}), 404
                existing_code = (existing or {}).get('code') or ''
                existing_category = (existing or {}).get('category') or DEFAULT_PROJECT_CATEGORY
                existing_attributes = parse_attributes((existing or {}).get('attributes'))
                projects_config = load_project_config(cursor)

                # درخواست‌های قدیمی که دسته نمی‌فرستند، دقیقاً قرارداد قبلی کد را
                # حفظ می‌کنند. فرم جدید همیشه category را می‌فرستد.
                category_supplied = 'category' in d
                if category_supplied:
                    category = str(d.get('category') or DEFAULT_PROJECT_CATEGORY).strip()
                    if category not in projects_config or not isinstance(projects_config[category], dict):
                        conn.rollback()
                        return jsonify({"success": False, "error": "دستهٔ پروژه یافت نشد", "field": "category"}), 400
                    settings = projects_config[category]
                else:
                    if p_id:
                        category = existing_category
                    elif DEFAULT_PROJECT_CATEGORY in projects_config:
                        category = DEFAULT_PROJECT_CATEGORY
                    else:
                        # اگر دستهٔ پیش‌فرض حذف شده باشد، کلاینت قدیمی بدون
                        # category هم به جای ساخت ردیف ناسازگار از دستهٔ موجود استفاده می‌کند.
                        category = next(iter(projects_config), DEFAULT_PROJECT_CATEGORY)
                    settings = projects_config.get(category) or {}
                prefix = category_prefix(category, settings)

                if 'attributes' in d:
                    attributes, attribute_error = validate_attributes(settings, d.get('attributes'))
                    if attribute_error:
                        conn.rollback()
                        return jsonify({"success": False, "error": attribute_error, "field": "attributes"}), 400
                elif p_id and category == existing_category:
                    attributes = existing_attributes
                else:
                    attributes = {}

                if category_supplied:
                    code, code_error, status = resolve_category_project_code(
                        cursor, d.get('code'), existing_code, prefix,
                        project_id=p_id, required=not bool(p_id),
                    )
                else:
                    code, code_error, status = resolve_project_code(
                        cursor, d.get('code'), project_id=p_id, required=not bool(p_id)
                    )
                if code_error:
                    conn.rollback()
                    field = 'prefix' if status == 400 and 'پیشوند' in code_error else 'code'
                    return jsonify({"success": False, "error": code_error, "field": field}), status
                if code is None and p_id:
                    code = existing_code or None
                attributes_json = json.dumps(attributes, ensure_ascii=False)
                if p_id:
                    cursor.execute(
                        "UPDATE projects SET name=%s, description=%s, category=%s, attributes=%s, code=%s WHERE id=%s",
                        (name, desc, category, attributes_json, code, p_id),
                    )
                    pid = p_id
                else:
                    cursor.execute(
                        "INSERT INTO projects (name, description, code, category, attributes) VALUES (%s, %s, %s, %s, %s)",
                        (name, desc, code, category, attributes_json),
                    )
                    pid = cursor.lastrowid
                conn.commit()
                return jsonify({
                    "success": True, "id": pid, "code": code,
                    "category": category, "attributes": attributes,
                })
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close(); conn.close()
        except Exception:
            app.logger.exception('خطا در ذخیره پروژه')
            return jsonify({"error": "خطای داخلی سرور هنگام ذخیره پروژه رخ داد."}), 500

    # 3. حذف پروژه (به همراه BOM و هزینه‌ها)

    @app.route('/api/projects/delete/<int:id>', methods=['DELETE'])
    def delete_project(id: int):
        conn = database.get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("DELETE FROM projects WHERE id=%s", (id,))
            conn.commit()
            return jsonify({"success": True})
        finally:
            cursor.close(); conn.close()

    # 4. دریافت اطلاعات کامل پروژه (BOM + Costs)

    @app.route('/api/projects/<int:id>/details', methods=['GET'])
    def get_project_details(id: int):
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT * FROM projects WHERE id=%s", (id,))
            project = cursor.fetchone()
            if not project: return jsonify({"error": "پروژه یافت نشد"}), 404
            project['category'] = project.get('category') or DEFAULT_PROJECT_CATEGORY
            project['attributes'] = parse_attributes(project.get('attributes'))

            # تبدیل تاریخ‌های پروژه به رشته
            if project.get('last_modified'): project['last_modified'] = str(project['last_modified'])
            if project.get('created_at'): project['created_at'] = str(project['created_at'])

            # اصلاحیه در routes.py -> تابع get_project_details
            bom_query = """
                SELECT 
                    pb.id as bom_id, pb.quantity as required_qty, pb.sort_order,
                    p.id as part_id, p.val, p.part_code, p.package, p.toman_price, p.usd_rate, 
                    p.storage_location, p.quantity as inventory_qty, p.type, p.watt, p.tolerance, p.tech
                FROM project_bom pb
                JOIN parts p ON pb.part_id = p.id
                WHERE pb.project_id = %s
                ORDER BY pb.sort_order ASC
            """
            cursor.execute(bom_query, (id,))
            bom_list = cursor.fetchall()

            # تبدیل مقادیر در لیست قطعات (حتی اگر لیست خالی باشد این کد خطا نمی‌دهد)
            for item in bom_list:
                for key in item:
                    if type(item[key]).__name__ == 'Decimal':
                        item[key] = float(item[key])
                    elif hasattr(item[key], 'isoformat'):
                        item[key] = str(item[key])

            cursor.execute("SELECT * FROM project_costs WHERE project_id=%s", (id,))
            costs_list = cursor.fetchall()

            # اصلاحیه مهم: تبدیل مقادیر در لیست هزینه‌ها
            for item in costs_list:
                for key, val in item.items():
                    if type(val).__name__ == 'Decimal': item[key] = float(val)

            # [۰.۱۸۸] ردیف‌های زیرپروژه با قیمت هر عدد از خود همان پروژه
            cursor.execute(
                "SELECT project_id, child_id, quantity FROM project_components WHERE project_id=%s ORDER BY sort_order",
                (id,),
            )
            component_rows = cursor.fetchall() or []
            live_costs = compute_project_costs(cursor)
            cursor.execute("SELECT id, code, name FROM projects")
            project_lookup = {}
            for row in (cursor.fetchall() or []):
                project_lookup[int(row["id"])] = row
            components = []
            for row in component_rows:
                child_id = int(row["child_id"])
                child = project_lookup.get(child_id, {})
                unit_usd = float(live_costs.get(child_id, {}).get("unit_usd", 0.0))
                quantity = int(row["quantity"] or 0)
                components.append({
                    "child_id": child_id,
                    "code": child.get("code") or "",
                    "name": child.get("name") or "",
                    "quantity": quantity,
                    "unit_usd": round(unit_usd, 6),
                    "total_usd": round(unit_usd * quantity, 6),
                })

            # [۰.۱۸۹] موجودی محصول از انبار محصول خوانده می‌شود (نه از BOM و نه حدس)
            project['stock_quantity'] = project_stock(cursor, int(id))
            stock_map = load_stock(cursor)
            for item in components:
                item['stock'] = int(stock_map.get(int(item['child_id']), 0))

            return jsonify({"project": project, "bom": bom_list, "costs": costs_list,
                            "components": components})
        finally:
            cursor.close(); conn.close()

    # 5. ذخیره تغییرات BOM و هزینه‌ها (اصلاح شده برای ذخیره قیمت دلار و ضرایب)

    @app.route('/api/projects/save_details', methods=['POST'])
    def save_project_details():
        try:
            d = request.json
            p_id = d.get('project_id')
            bom_items = d.get('bom', [])
            cost_items = d.get('costs', [])

            # دریافت مقادیر جدید برای آپدیت پروژه
            conv_rate = d.get('conversion_rate', 0)
            p_profit = d.get('part_profit', 0)
            total_usd = d.get('total_price_usd', 0)
            total_count = d.get('total_count', 0)
            # [۰.۱۸۵] تعداد تولید هم ذخیره می‌شود تا با باز کردن دوبارهٔ پروژه از دست نرود
            try:
                production_count = max(1, int(d.get('production_count') or 1))
            except (TypeError, ValueError):
                production_count = 1

            conn = database.get_db_connection()
            cursor = conn.cursor()
            try:
                conn.start_transaction()
                # بروزرسانی BOM
                cursor.execute("DELETE FROM project_bom WHERE project_id=%s", (p_id,))
                if bom_items:
                    bom_values = []
                    for idx, item in enumerate(bom_items):
                        bom_values.append((p_id, item['part_id'], item['required_qty'], idx))
                    cursor.executemany("INSERT INTO project_bom (project_id, part_id, quantity, sort_order) VALUES (%s, %s, %s, %s)", bom_values)

                # [۰.۱۸۸] زیرپروژه‌ها: اول اعتبارسنجی (خودپروژه، تکرار، حلقه، عدد مثبت) بعد جایگزینی
                if 'components' in d:
                    clean_components, components_error = validate_components(cursor, p_id, d.get('components') or [])
                    if components_error:
                        conn.rollback()
                        return jsonify({"success": False, "error": components_error}), 400
                    cursor.execute("DELETE FROM project_components WHERE project_id=%s", (p_id,))
                    if clean_components:
                        cursor.executemany(
                            "INSERT INTO project_components (project_id, child_id, quantity, sort_order) VALUES (%s, %s, %s, %s)",
                            [(p_id, child_id, quantity, idx) for idx, (child_id, quantity) in enumerate(clean_components)],
                        )

                # بروزرسانی هزینه‌ها
                cursor.execute("DELETE FROM project_costs WHERE project_id=%s", (p_id,))
                if cost_items:
                    cost_values = [(p_id, c['description'], float(c['cost'])) for c in cost_items if c.get('description')]
                    if cost_values:
                        cursor.executemany("INSERT INTO project_costs (project_id, description, cost) VALUES (%s, %s, %s)", cost_values)

                # [مهم] آپدیت اطلاعات مالی پروژه در جدول اصلی
                update_sql = """
                    UPDATE projects 
                    SET last_modified=NOW(), 
                        conversion_rate=%s, 
                        part_profit=%s, 
                        total_price_usd=%s, 
                        total_parts_count=%s, 
                        production_count=%s 
                    WHERE id=%s
                """
                cursor.execute(update_sql, (conv_rate, p_profit, total_usd, total_count, production_count, p_id))

                conn.commit()
                return jsonify({"success": True})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close(); conn.close()
        except Exception:
            app.logger.exception('خطا در ذخیره جزئیات پروژه')
            return jsonify({"error": "خطای داخلی سرور هنگام ذخیره جزئیات پروژه رخ داد."}), 500

    # 6. کسر کامل پروژه پس از بررسی کسری تمام قطعات

    @app.route('/api/projects/deduct', methods=['POST'])
    def deduct_project_bom():
        try:
            d = request.json
            p_id = d.get('project_id')
            count = d.get('count', 1)
            if type(p_id) is not int or p_id <= 0 or type(count) is not int or not 0 < count <= 2147483647:
                return jsonify({"error": "شناسه پروژه و تعداد تولید باید عدد صحیح و مثبت باشند"}), 400
            user = current_username('System')
            conn = database.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute("SELECT name FROM projects WHERE id=%s FOR UPDATE", (p_id,))
                p_row = cursor.fetchone()
                if not p_row:
                    conn.rollback()
                    return jsonify({"error": "پروژه یافت نشد"}), 404
                project_name = p_row['name']
                # [۰.۱۹۳] انبار کسر: انتخاب کاربر؛ بدون انتخاب، انبار پیش‌فرض (رفتار قبلی)
                warehouse_id, warehouse_error, warehouse_status = resolve_entry_warehouse(
                    cursor, d.get("warehouse_id"), ""
                )
                if warehouse_error:
                    conn.rollback()
                    return jsonify({"success": False, "error": warehouse_error}), warehouse_status
                cursor.execute("SELECT name FROM warehouses WHERE id=%s", (warehouse_id,))
                warehouse_row = cursor.fetchone() or {}
                warehouse_name = (warehouse_row.get('name') if isinstance(warehouse_row, dict) else None) or ''
                cursor.execute("SELECT part_id, quantity FROM project_bom WHERE project_id=%s FOR UPDATE", (p_id,))
                bom = cursor.fetchall()
                if not bom:
                    conn.rollback()
                    return jsonify({"error": "لیست قطعات پروژه خالی است"}), 400
                totals = {}
                for entry in bom:
                    amount = entry['quantity']
                    if type(amount) is not int or amount <= 0:
                        conn.rollback()
                        return jsonify({"error": "تعداد قطعه در پروژه نامعتبر است"}), 400
                    part_id = entry['part_id']
                    totals[part_id] = totals.get(part_id, 0) + amount * count
                    if totals[part_id] > 2147483647:
                        conn.rollback()
                        return jsonify({"error": "تعداد موردنیاز بیش از حد مجاز است"}), 400
                expected = d.get('expected_bom')
                if expected is not None:
                    if not isinstance(expected, list):
                        conn.rollback()
                        return jsonify({"error": "فهرست قطعات ارسالی نامعتبر است"}), 400
                    displayed = {}
                    for entry in expected:
                        if not isinstance(entry, dict):
                            conn.rollback()
                            return jsonify({"error": "فهرست قطعات ارسالی نامعتبر است"}), 400
                        part_id, qty = entry.get('part_id'), entry.get('quantity')
                        if type(part_id) is not int or part_id <= 0 or type(qty) is not int or qty <= 0:
                            conn.rollback()
                            return jsonify({"error": "تعداد قطعات ارسالی نامعتبر است"}), 400
                        displayed[part_id] = displayed.get(part_id, 0) + qty * count
                    if displayed != totals:
                        conn.rollback()
                        return jsonify({"error": "لیست قطعات نمایش‌داده‌شده با پروژه ذخیره‌شده یکسان نیست؛ پروژه را ذخیره یا دوباره باز کنید."}), 409
                locked = {}
                for part_id in sorted(totals):
                    cursor.execute("SELECT * FROM parts WHERE id = %s FOR UPDATE", (part_id,))
                    part = cursor.fetchone()
                    if not part:
                        conn.rollback()
                        return jsonify({"error": "یک قطعه پروژه در انبار یافت نشد"}), 404
                    locked[part_id] = part
                shortages = []
                for part_id, it in locked.items():
                    req = totals[part_id]
                    # موجودی همان انبار انتخاب‌شده ملاک است، نه جمع کل انبارها
                    available = warehouse_stock.quantity_in(cursor, part_id, warehouse_id)
                    if available < req:
                        # آخرین ورود مثبت؛ قیمت‌های تاریخی هرگز تغییر داده نمی‌شوند.
                        cursor.execute("SELECT unit_price, usd_rate FROM purchase_log WHERE part_id=%s AND quantity_added > 0 AND operation_type LIKE 'ENTRY%%' ORDER BY log_id DESC LIMIT 1", (part_id,))
                        purchase = cursor.fetchone() or {}
                        shortages.append({"last_purchase_price": float(purchase['unit_price']) if purchase.get('unit_price') is not None else None,
                                          "last_purchase_usd_rate": float(purchase['usd_rate']) if purchase.get('usd_rate') is not None else None,
                                          "id": part_id, "val": it['val'], "part_code": it['part_code'], "required": req,
                                          "in_stock": available, "missing": req - available, "location": it['storage_location'],
                                          "package": it['package'], "watt": it['watt'], "tolerance": it['tolerance'],
                                          "tech": it['tech'], "vendor_name": it['vendor_name'],
                                          "warehouse": warehouse_name})
                if shortages:
                    checked_at = time.time()
                    conn.rollback()
                    return jsonify({"success": False, "status": "shortage", "shortages": shortages,
                                    "checked_at": checked_at,
                                    "warehouse": {"id": warehouse_id, "name": warehouse_name},
                                    "error": f"موجودی برخی قطعات در انبار «{warehouse_name}» کافی نیست"})

                for part_id, it in locked.items():
                    deduct = totals[part_id]
                    if deduct > 0:
                        # تبدیل قیمت به float برای ثبت در لاگ
                        price = float(it['toman_price']) if it['toman_price'] else 0
                        log_sql = """INSERT INTO purchase_log (part_id, val, quantity_added, unit_price, operation_type, username, reason, part_code, package, storage_location, timestamp) VALUES (%s, %s, %s, %s, 'EXIT (Project)', %s, %s, %s, %s, %s, NOW())"""
                        cursor.execute(log_sql, (it['id'], it['val'], -deduct, price, user, f"پروژه: {project_name}", it['part_code'], it['package'], it['storage_location']))
                        # [۰.۱۹۱/۰.۱۹۳] کسر از انبار انتخاب‌شده، وصل به همین سند تاریخچه
                        _, stock_error, stock_status = warehouse_stock.apply_change(
                            cursor, part_id, warehouse_id, -deduct, 'out',
                            reference=f"پروژه: {project_name}", username=user, note='مصرف پروژه',
                            log_id=cursor.lastrowid,
                        )
                        if stock_error:
                            conn.rollback()
                            return jsonify({"success": False, "error": stock_error}), stock_status
                        warehouse_stock.sync_total(cursor, part_id)
                conn.commit()
                return jsonify({"success": True,
                                "warehouse": {"id": warehouse_id, "name": warehouse_name}})
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close(); conn.close()
        except Exception:
            app.logger.exception('خطا در کسر موجودی پروژه')
            return jsonify({"error": "خطای داخلی سرور هنگام کسر موجودی پروژه رخ داد."}), 500

    # --------------------------------------------------------------------------
    # 7. کپی پروژه (Duplicate) - ایجاد نسخه جدید از پروژه به همراه BOM، هزینه‌ها و زیرپروژه‌ها
    # --------------------------------------------------------------------------

    @app.route('/api/projects/duplicate/<int:id>', methods=['POST'])
    def duplicate_project(id: int):
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            conn.start_transaction()
            # 1. دریافت اطلاعات پروژه اصلی
            cursor.execute("SELECT * FROM projects WHERE id=%s", (id,))
            original = cursor.fetchone()
            if not original:
                conn.rollback()
                return jsonify({"error": "پروژه یافت نشد"}), 404

            # 2. ساخت نام جدید و ایجاد پروژه جدید (شامل کپی نرخ تسعیر و سود)
            new_name = f"{original['name']} - Copy"
            conv_rate = original.get('conversion_rate', 0)
            p_profit = original.get('part_profit', 0)

            # دسته و مشخصات پویا نیز متعلق به خود پروژه‌اند؛ در کپی نباید
            # به دستهٔ پیش‌فرض PRJ یا attributes خالی برگردند. کد کپی نمی‌شود،
            # چون یکتایی سراسری کد قطعه/پروژه باید حفظ بماند.
            cursor.execute(
                "INSERT INTO projects (name, description, conversion_rate, part_profit, category, attributes, created_at, last_modified) VALUES (%s, %s, %s, %s, %s, %s, NOW(), NOW())",
                (new_name, original.get('description', ''), conv_rate, p_profit,
                 original.get('category') or DEFAULT_PROJECT_CATEGORY,
                 json.dumps(parse_attributes(original.get('attributes')), ensure_ascii=False))
            )
            new_id = cursor.lastrowid

            # 3. کپی کردن آیتم‌های BOM
            cursor.execute("SELECT part_id, quantity, sort_order FROM project_bom WHERE project_id=%s", (id,))
            bom_items = cursor.fetchall()
            if bom_items:
                bom_values = [(new_id, item['part_id'], item['quantity'], item['sort_order']) for item in bom_items]
                cursor.executemany("INSERT INTO project_bom (project_id, part_id, quantity, sort_order) VALUES (%s, %s, %s, %s)", bom_values)

            # 4. کپی کردن هزینه‌های جانبی
            cursor.execute("SELECT description, cost FROM project_costs WHERE project_id=%s", (id,))
            cost_items = cursor.fetchall()
            if cost_items:
                cost_values = [(new_id, item['description'], item['cost']) for item in cost_items]
                cursor.executemany("INSERT INTO project_costs (project_id, description, cost) VALUES (%s, %s, %s)", cost_values)

            # 5. کپی لینک زیرپروژه‌ها. فرزندها خودشان کپی نمی‌شوند؛ همان پروژه‌های
            # موجود با همان تعداد به کپی متصل می‌مانند تا بهای زنده برابر مبدأ باشد.
            cursor.execute(
                "SELECT child_id, quantity, sort_order FROM project_components WHERE project_id=%s", (id,)
            )
            component_items = cursor.fetchall()
            if component_items:
                component_values = [
                    (new_id, item['child_id'], item['quantity'], item['sort_order'])
                    for item in component_items
                ]
                cursor.executemany(
                    "INSERT INTO project_components (project_id, child_id, quantity, sort_order) VALUES (%s, %s, %s, %s)",
                    component_values,
                )

            conn.commit()
            return jsonify({"success": True})
        except Exception:
            conn.rollback()
            app.logger.exception('خطا در تکثیر پروژه')
            return jsonify({"error": "خطای داخلی سرور هنگام تکثیر پروژه رخ داد."}), 500
        finally:
            cursor.close()
            conn.close()
