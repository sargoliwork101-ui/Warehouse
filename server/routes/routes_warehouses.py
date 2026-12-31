# -*- coding: utf-8 -*-
# ==============================================================================
# نسخه: 0.2.05
# فایل: server/routes/routes_warehouses.py
#
# توضیحات کلی فایل:
# اندپوینت‌های دادهٔ پایهٔ انبارها: فهرست انبارها، ساخت/ویرایش/فعال‌سازی، و آدرس‌های
# مخصوص هر انبار. این مرحله فقط تعریف است و هیچ عدد موجودی را تغییر نمی‌دهد.
# ==============================================================================

from datetime import datetime

from flask import jsonify, request

import server.core.database as database
from server.core import warehouse_stock
from server.core import warehouses as warehouse_core
from server.routes.routes_common import current_username


def register_warehouse_routes(app, server_state):
    @app.route('/api/warehouses', methods=['GET'])
    def list_warehouses():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            warehouse_core.ensure_default_warehouse(cursor)
            conn.commit()
            return jsonify(warehouse_core.list_warehouses(cursor))
        finally:
            cursor.close(); conn.close()

    @app.route('/api/parts/<int:part_id>/stock', methods=['GET'])
    def part_stock_breakdown(part_id: int):
        """جمع کل و تفکیک موجودی یک قطعه در انبارها (برای کلیک روی عدد موجودی)."""
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            warehouse_core.ensure_default_warehouse(cursor)
            conn.commit()
            cursor.execute("SELECT id, quantity FROM parts WHERE id=%s", (part_id,))
            part_row = cursor.fetchone()
            if not part_row:
                return jsonify({"error": "قطعه یافت نشد."}), 404
            data = warehouse_stock.breakdown(cursor, part_id)
            # [۰.۲۰۰] عدد لیست (`parts.quantity`) و جمع انبارها جدا برگردانده می‌شوند؛
            # اگر یکی نبود، پاپ‌آپ خودش می‌گوید و دکمهٔ «تراز» را نشان می‌دهد
            listed = int((part_row.get("quantity") if isinstance(part_row, dict) else part_row[1]) or 0)
            data["part_quantity"] = listed
            data["difference"] = listed - int(data.get("total", 0))
            return jsonify(data)
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/reconcile', methods=['POST'])
    def reconcile_warehouses():
        """[۰.۲۰۰] تراز موجودی انبارها با عدد لیست هر قطعه (idempotent، با سند).

        وقتی دیتابیس قدیمی یا بازیابی‌شده ردیف انباری ندارد، پاپ‌آپ تفکیک همه را صفر
        نشان می‌داد. این مسیر همان اصلاح مهاجرت ۰.۱۹۵ را به‌خواست کاربر اجرا می‌کند:
        عدد لیست دست‌نخورده می‌ماند و سهم انبارها با سند `opening`/`adjust` یکی می‌شود.
        """
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            warehouse_core.ensure_default_warehouse(cursor)
            fixed = warehouse_stock.reconcile_with_totals(
                cursor, datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            )
            conn.commit()
            return jsonify({"success": True, "fixed": fixed})
        except Exception:  # noqa: BLE001 - پیام فارسی برای کاربر
            conn.rollback()
            app.logger.exception('reconcile warehouses failed')
            return jsonify({"success": False, "error": "تراز موجودی انجام نشد؛ دوباره تلاش کنید."}), 500
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/save', methods=['POST'])
    def save_warehouse():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            result, error, status = warehouse_core.save_warehouse(
                cursor, data.get("id"), data.get("name"), data.get("note"), data.get("is_default")
            )
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()
            return jsonify({"success": True, **result})
        except Exception:  # noqa: BLE001 - پیام فارسی برای کاربر
            conn.rollback()
            app.logger.exception('save warehouse failed')
            return jsonify({"success": False, "error": "ذخیرهٔ انبار انجام نشد؛ دوباره تلاش کنید."}), 500
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/toggle', methods=['POST'])
    def toggle_warehouse():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            result, error, status = warehouse_core.set_active(cursor, data.get("id"), data.get("is_active"))
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()
            return jsonify({"success": True, **result})
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/transfer', methods=['POST'])
    def transfer_stock():
        """انتقال موجودی بین دو انبار (جمع کل عوض نمی‌شود)."""
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            conn.start_transaction()
            part = None
            if data.get("part_id") not in (None, ""):
                try:
                    part_id = int(data.get("part_id"))
                except (TypeError, ValueError):
                    conn.rollback()
                    return jsonify({"success": False, "error": "شناسهٔ قطعه نامعتبر است."}), 400
                cursor.execute("SELECT id, part_code, val FROM parts WHERE id=%s", (part_id,))
                row = cursor.fetchone()
                part = {"id": part_id, "part_code": (row or {}).get("part_code", ""),
                        "val": (row or {}).get("val", "")} if row else None
            else:
                part = warehouse_stock.find_part_by_code(cursor, data.get("part_code"))
            if not part:
                conn.rollback()
                return jsonify({"success": False, "error": "قطعه‌ای با این کد پیدا نشد."}), 404

            source_id, error, status = warehouse_core.resolve_entry_warehouse(
                cursor, data.get("from_warehouse_id"), ""
            )
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            target_id, error, status = warehouse_core.resolve_entry_warehouse(
                cursor, data.get("to_warehouse_id"), ""
            )
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status

            try:
                quantity = int(data.get("quantity"))
            except (TypeError, ValueError):
                conn.rollback()
                return jsonify({"success": False, "error": "تعداد انتقال باید عدد صحیح باشد."}), 400

            result, error, status = warehouse_stock.transfer(
                cursor, part["id"], source_id, target_id, quantity,
                reference="انتقال بین انبار", username=current_username(),
                note=str(data.get("note") or "")[:255],
                created_at=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            )
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()

            cursor.execute("SELECT id, name FROM warehouses WHERE id IN (%s, %s)", (source_id, target_id))
            names = {int(row["id"]): row["name"] for row in (cursor.fetchall() or [])}
            result["from"]["name"] = names.get(source_id, "")
            result["to"]["name"] = names.get(target_id, "")
            result["part"] = part
            return jsonify({"success": True, **result})
        except Exception:  # noqa: BLE001 - پیام فارسی برای کاربر
            conn.rollback()
            app.logger.exception('transfer stock failed')
            return jsonify({"success": False, "error": "انتقال انجام نشد؛ دوباره تلاش کنید."}), 500
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/<int:warehouse_id>/locations', methods=['GET'])
    def warehouse_locations(warehouse_id):
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute("SELECT id FROM warehouses WHERE id=%s", (warehouse_id,))
            if not cursor.fetchone():
                return jsonify({"error": "انبار یافت نشد."}), 404
            return jsonify(warehouse_core.list_locations(cursor, warehouse_id))
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/<int:warehouse_id>/locations/save', methods=['POST'])
    def add_warehouse_location(warehouse_id):
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            # با «id» یعنی تغییر نام همان آدرس؛ بدون آن یعنی افزودن آدرس تازه.
            if data.get("id") not in (None, ""):
                result, error, status = warehouse_core.rename_location(
                    cursor, warehouse_id, data.get("id"), data.get("name")
                )
            else:
                result, error, status = warehouse_core.add_location(cursor, warehouse_id, data.get("name"))
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()
            return jsonify({"success": True, **result})
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/<int:warehouse_id>/locations/reorder', methods=['POST'])
    def reorder_warehouse_locations(warehouse_id):
        """ذخیرهٔ ترتیب آدرس‌ها؛ همین ترتیب در فهرست آبشاری فرم‌ها دیده می‌شود."""
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            result, error, status = warehouse_core.reorder_locations(
                cursor, warehouse_id, data.get("order")
            )
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()
            return jsonify({"success": True, **result})
        finally:
            cursor.close(); conn.close()

    @app.route('/api/warehouses/<int:warehouse_id>/locations/delete', methods=['POST'])
    def delete_warehouse_location(warehouse_id):
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"success": False, "error": "دادهٔ ارسالی نامعتبر است."}), 400
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            ok, error, status = warehouse_core.delete_location(cursor, warehouse_id, data.get("name"))
            if error:
                conn.rollback()
                return jsonify({"success": False, "error": error}), status
            conn.commit()
            return jsonify({"success": True, "deleted": ok})
        finally:
            cursor.close(); conn.close()
