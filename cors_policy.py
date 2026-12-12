"""Exact, opt-in browser origin policy; not a substitute for API authorization."""
import json
import os
import re
import tempfile
from urllib.parse import urlsplit

from flask import request
import config

ORIGINS_FILE = os.path.join(config.BASE_DIR, 'allowed_origins.json')
MAX_ORIGINS = 32


def validate_origins(origins):
    if not isinstance(origins, list) or len(origins) > MAX_ORIGINS:
        raise ValueError('فهرست آدرس‌ها نامعتبر یا بیش از حد طولانی است.')
    result = []
    for origin in origins:
        if not isinstance(origin, str) or len(origin) > 253 or origin != origin.strip():
            raise ValueError('آدرس نامعتبر است.')
        try:
            parsed = urlsplit(origin)
            port = parsed.port
        except ValueError as exc:
            raise ValueError('آدرس نامعتبر است.') from exc
        host = parsed.hostname or ''
        if (parsed.scheme != 'https' or not host or parsed.username is not None or parsed.password is not None
                or parsed.path or parsed.query or parsed.fragment or '*' in origin
                or not re.fullmatch(r'[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?', host)
                or '..' in host or (port is not None and not 1 <= port <= 65535)
                or parsed.netloc != host + (f':{port}' if port is not None else '')):
            raise ValueError('فقط آدرس کامل و دقیق HTTPS بدون مسیر یا نام کاربری پذیرفته می‌شود.')
        if origin not in result:
            result.append(origin)
    return result


def load_origins():
    try:
        with open(ORIGINS_FILE, encoding='utf-8') as f:
            return validate_origins(json.load(f))
    except (OSError, ValueError, TypeError):
        return []  # fail closed: never grant an unvalidated origin


def save_origins(origins):
    origins = validate_origins(origins)
    directory = os.path.dirname(ORIGINS_FILE)
    fd, name = tempfile.mkstemp(prefix='.origins-', suffix='.tmp', dir=directory)
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(origins, f, ensure_ascii=False)
        os.replace(name, ORIGINS_FILE)
    finally:
        if os.path.exists(name):
            os.unlink(name)
    return origins


def install_cors(app):
    @app.after_request
    def apply_browser_origin_policy(response):
        if not request.path.startswith('/api/'):
            return response
        response.vary.add('Origin')
        origin = request.headers.get('Origin')
        if origin and origin in load_origins():
            response.headers['Access-Control-Allow-Origin'] = origin
            if request.method == 'OPTIONS':
                response.headers['Access-Control-Allow-Methods'] = 'GET, POST, DELETE, OPTIONS'
                response.headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type'
        return response
