# -*- coding: utf-8 -*-
# ==============================================================================
# نسخه: 0.192
# فایل: server/routes/routes_warehouses.py
#
# توضیحات کلی فایل:
# اندپوینت‌های دادهٔ پایهٔ انبارها: فهرست انبارها، ساخت/ویرایش/فعال‌سازی، و آدرس‌های
# مخصوص هر انبار. این مرحله فقط تعریف است و هیچ عدد موجودی را تغییر نمی‌دهد.
# ==============================================================================

from flask import jsonify, request

import server.core.database as database
from server.core import warehouse_stock
from server.core import warehouses as warehouse_core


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
            cursor.execute("SELECT id FROM parts WHERE id=%s", (part_id,))
            if not cursor.fetchone():
                return jsonify({"error": "قطعه یافت نشد."}), 404
            return jsonify(warehouse_stock.breakdown(cursor, part_id))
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
