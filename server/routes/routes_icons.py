# -*- coding: utf-8 -*-
# نسخه: 0.2.27
"""API آیکون‌های SVG سفارشی؛ مدیریت فقط برای نقش admin."""
from __future__ import annotations

import os

from flask import g, jsonify, request

import server.core.database as database
from server.core import custom_icons as icon_store


def _current_user_is_admin() -> bool:
    """نقش را از رکورد فعلی DB می‌خوانیم، نه از نشست ممکن است کهنه باشد."""
    session = g.get('current_user') if hasattr(g, 'get') else None
    username = (session or {}).get('username')
    if not isinstance(username, str) or not username:
        return False
    conn = database.get_db_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        try:
            cursor.execute('SELECT role FROM users WHERE username=%s', (username,))
            row = cursor.fetchone()
        finally:
            cursor.close()
    finally:
        conn.close()
    return bool(row and row.get('role') == 'admin')


def _forbidden():
    return jsonify({'success': False, 'error': 'مدیریت آیکون فقط برای ادمین مجاز است.'}), 403


def register_icon_routes(app, server_state):
    """سه مسیر کوچک: فهرست برای نمایش، آپلود/حذف فقط برای ادمین."""

    @app.route('/api/icons', methods=['GET'])
    def list_icons():
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            return jsonify(icon_store.list_custom_icons(cursor))
        finally:
            cursor.close()
            conn.close()

    @app.route('/api/icons/upload', methods=['POST'])
    def upload_icon():
        if not _current_user_is_admin():
            return _forbidden()
        uploaded = request.files.get('file')
        if uploaded is None or not uploaded.filename:
            return jsonify({'success': False, 'error': 'فایل SVG انتخاب نشده است.'}), 400
        if not uploaded.filename.lower().endswith('.svg'):
            return jsonify({'success': False, 'error': 'فقط فایل با پسوند .svg مجاز است.'}), 400
        # خواندن محدود از حافظه جلوگیری می‌کند؛ حتی content-length جعلی هم ملاک نیست.
        raw = uploaded.read(icon_store.MAX_SVG_BYTES + 1)
        if len(raw) > icon_store.MAX_SVG_BYTES:
            return jsonify({'success': False, 'error': 'حجم فایل SVG از ۱۲۸ کیلوبایت بیشتر است.'}), 413
        if not raw.strip():
            return jsonify({'success': False, 'error': 'فایل SVG خالی است.'}), 400
        label = request.form.get('label') or os.path.splitext(uploaded.filename)[0]
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            try:
                icon = icon_store.create_custom_icon(cursor, label, raw)
                conn.commit()
            except icon_store.SvgTooLargeError as exc:
                conn.rollback()
                return jsonify({'success': False, 'error': str(exc)}), 413
            except ValueError as exc:
                conn.rollback()
                return jsonify({'success': False, 'error': str(exc)}), 400
            return jsonify({'success': True, 'icon': icon}), 200
        finally:
            cursor.close()
            conn.close()

    @app.route('/api/icons/<icon_id>', methods=['DELETE'])
    def delete_icon(icon_id):
        if not _current_user_is_admin():
            return _forbidden()
        conn = database.get_db_connection()
        cursor = conn.cursor(dictionary=True)
        try:
            try:
                deleted = icon_store.delete_custom_icon(cursor, icon_id)
                if not deleted:
                    conn.rollback()
                    return jsonify({'success': False, 'error': 'آیکون پیدا نشد.'}), 404
                conn.commit()
            except icon_store.CustomIconInUseError as exc:
                conn.rollback()
                return jsonify({'success': False, 'error': str(exc)}), 409
            except ValueError as exc:
                conn.rollback()
                return jsonify({'success': False, 'error': str(exc)}), 400
            return jsonify({'success': True})
        finally:
            cursor.close()
            conn.close()
