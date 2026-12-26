"""پنل فروشنده: HTML، `PanelPresence` و سرور HTTP محلی.

از تقسیم `manager.py` در نسخهٔ ۵.۴۱ بیرون کشیده شد؛ بدنهٔ هیچ تابع/کلاسی عوض نشده است.
"""
from __future__ import annotations

from collections.abc import Callable
import hmac
import json
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlsplit
from server.core.license_guard import (  # noqa: E402
    LICENSE_MODULES,
    MODULE_LABELS_FA,
    VENDOR_CONTACT_KEYS,
    LicenseError,
    SECURITY_GATE,
    compute_hardware_id,
    ed25519_public_key,
    get_vendor_contact_info,
    issue_license_token,
    normalize_hardware_id,
    normalize_vendor_contact_dict,
    plan_label_fa,
    verify_license_token,
)
from license_tool.manager_config import (
    APP_VERSION,
    MASTER_SECRET_BYTES,
    _FA_DIGITS,
    _STATIC_ASSETS_DIR,
)
from license_tool.manager_vault import (
    SellerKeyLostError,
    SellerVault,
)


_PANEL_HTML = """<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <title>H&amp;Y Warehouse — پنل فروشندهٔ لایسنس</title>
  <link rel="icon" type="image/png" href="/assets/icon128.png">
  <style>
    @font-face{font-family:Vazirmatn;src:url('/assets/Vazirmatn.woff2') format('woff2');font-weight:100 900;font-display:swap}
    :root{
      --bg:#0b0d12;--surface:#10131a;--surface-2:#171b25;--panel:#13161e;
      --line:#252b38;--line-2:#333b4d;--text:#e8eaf2;--muted:#8a92a6;--faint:#5b6375;
      --a1:#8b7bff;--a2:#5e9dff;
      --grad:linear-gradient(135deg,#8b7bff,#5e9dff);
      --grad-ok:linear-gradient(135deg,#10b981,#34d399);
      --danger:#fb7185;--warning:#fbbf24;
      --shadow:0 18px 50px #0009;
    }
    body.light{
      --bg:#f3f4f8;--surface:#fff;--surface-2:#f0f1f6;--panel:#fff;
      --line:#dfe2eb;--line-2:#c9cfdd;--text:#202536;--muted:#667085;--faint:#98a2b3;
      --shadow:0 18px 50px #24304a22;
    }
    *{box-sizing:border-box}
    html,body{margin:0;min-height:100vh;background:radial-gradient(circle at 85% -20%,#29214c66,transparent 38%),var(--bg);color:var(--text);font:13px/1.8 Vazirmatn,Tahoma,sans-serif}
    body.light{background:radial-gradient(circle at 85% -20%,#8b7bff20,transparent 42%),var(--bg)}
    button,input,select,textarea{font:inherit;color:inherit}
    input,textarea{user-select:text;-webkit-user-select:text}
    code{font:700 11.5px/1.5 Consolas,"Courier New",monospace;padding:1px 6px;border-radius:6px;background:color-mix(in srgb,var(--a2) 13%,var(--bg));border:1px solid color-mix(in srgb,var(--a2) 34%,var(--line));color:var(--a2)}

    /* Sticky Topbar — exact match with H&Y Warehouse main window */
    .topbar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 18px;border-bottom:1px solid var(--line);background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(14px);flex-wrap:wrap}
    .topbar-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .brand{display:flex;align-items:center;gap:10px}
    .logo{width:34px;height:34px;border-radius:9px;box-shadow:0 6px 18px #8b7bff38}
    .brand h1{margin:0;font-size:15px;font-weight:800;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .brand-sub{display:block;font-size:11px;color:var(--muted)}
    .ver{font-size:11px;padding:1px 8px;border-radius:999px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--a1);font-weight:700}

    /* Buttons & Icons — exact match with H&Y Warehouse (.bt / .btn-ico) */
    .btn-ico{width:15px;height:15px;flex:0 0 auto;stroke:currentColor;fill:none;stroke-width:1.85;stroke-linecap:round;stroke-linejoin:round}
    button,.bt{border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);border-radius:9px;padding:7px 12px;cursor:pointer;transition:.16s;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;font-weight:600;font-size:12.5px}
    button:hover:not(:disabled),.bt:hover:not(:disabled){border-color:var(--a1);transform:translateY(-1px)}
    button:disabled,.bt:disabled{opacity:.46;cursor:not-allowed;transform:none}
    button.primary,.bt.primary{background:var(--grad);border-color:transparent;color:#fff;font-weight:700;box-shadow:0 8px 22px #8b7bff30}
    button.ok,button.success,.bt.success{background:var(--grad-ok);border-color:transparent;color:#05261c;font-weight:800}
    body.light button.ok,body.light button.success,body.light .bt.success{color:#fff}
    button.danger-ghost,button.danger,.bt.danger{color:var(--danger);border-color:#fb718548;background:color-mix(in srgb,var(--danger) 8%,var(--surface-2))}
    button.danger-solid{background:linear-gradient(135deg,#e11d48,#fb7185);border-color:transparent;color:#fff;font-weight:700}
    button.sm,.bt.sm{padding:4px 10px;font-size:11.5px;border-radius:8px}
    .icon-close{width:30px;height:30px;padding:0;border-radius:8px;font-size:16px}
    .setup-top-btn{background:color-mix(in srgb,var(--a1) 14%,var(--surface-2));border-color:color-mix(in srgb,var(--a1) 48%,var(--line-2));font-weight:700}

    /* Main Shell & Panels */
    .shell{max-width:1260px;margin:0 auto;padding:16px 18px 68px;display:flex;flex-direction:column;gap:14px}
    .panel,.card{background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--line);border-radius:13px;padding:18px 20px;box-shadow:0 10px 28px #00000018}
    .status-strip{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:13px 18px}
    .status-strip-pills{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .status-strip-note{margin:6px 0 0;font-size:11.8px;color:var(--muted)}
    .key-alert{margin:10px 0 0;padding:10px 13px;border-radius:10px;font-size:12.4px;line-height:1.85;font-weight:600;border:1px solid #fbbf2455;background:color-mix(in srgb,#f59e0b 12%,transparent);color:#fbbf24}
    .key-alert.danger{border-color:#fb718555;background:color-mix(in srgb,#e11d48 12%,transparent);color:#fb7185}
    .key-alert ul{margin:6px 0 0;padding-right:18px}
    .key-alert li{margin:3px 0}

    /* Pills & Badges — exact match with Studio .summary-pill / .lic-pill */
    .pill{display:inline-flex;align-items:center;gap:6px;padding:3.5px 11px;border-radius:999px;font-size:11.5px;font-weight:700;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);white-space:nowrap}
    .pill-dot{width:7px;height:7px;border-radius:50%;background:var(--muted);flex:none}
    .pill-ok{border-color:#10b98166;background:color-mix(in srgb,#10b981 12%,var(--surface-2));color:#34d399}
    .pill-ok .pill-dot{background:#10b981;box-shadow:0 0 8px #10b98199}
    body.light .pill-ok{color:#047857}
    .pill-warn{border-color:#fbbf2466;background:color-mix(in srgb,#fbbf24 13%,var(--surface-2));color:#fbbf24}
    body.light .pill-warn{color:#b45309}
    .pill-danger{border-color:#fb718566;background:color-mix(in srgb,#fb7185 12%,var(--surface-2));color:#fb7185}
    body.light .pill-danger{color:#be123c}
    .pill-info{border-color:color-mix(in srgb,var(--a1) 50%,var(--line-2));background:color-mix(in srgb,var(--a1) 12%,var(--surface-2));color:var(--a2)}
    body.light .pill-info{color:#4f46e5}

    /* KPI Summary Grid */
    .kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
    .kpi-card{background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--line);border-radius:13px;padding:14px 16px;display:flex;flex-direction:column;gap:3px}
    .kpi-label{font-size:11.8px;color:var(--muted);font-weight:600}
    .kpi-val{font-size:24px;font-weight:800;letter-spacing:-.4px;line-height:1.3}
    .kpi-ok .kpi-val{color:#34d399}
    .kpi-warn .kpi-val{color:var(--warning)}
    .kpi-danger .kpi-val{color:var(--danger)}
    .kpi-info .kpi-val{color:var(--a1)}
    body.light .kpi-ok .kpi-val{color:#059669}
    body.light .kpi-warn .kpi-val{color:#b45309}
    body.light .kpi-danger .kpi-val{color:#e11d48}

    /* Navigation Tabs — Studio .action-group capsule bar */
    .tabs-bar{display:inline-flex;gap:6px;padding:5px;border-radius:12px;border:1px solid var(--line-2);background:color-mix(in srgb,var(--surface) 80%,var(--surface-2));width:fit-content;max-width:100%;flex-wrap:wrap}
    .tab-btn{background:transparent;color:var(--muted);border:1px solid transparent;padding:7px 15px;border-radius:9px;font-size:12.5px;font-weight:700;cursor:pointer;transition:.16s}
    .tab-btn:hover{color:var(--text);background:var(--surface-2);border-color:var(--line-2);transform:none}
    .tab-btn.active{background:var(--grad);color:#fff;border-color:transparent;box-shadow:0 6px 18px #8b7bff35}
    .tab-count{font-size:10.5px;padding:1px 7px;border-radius:999px;background:#ffffff28;color:inherit;font-weight:800}
    body.light .tab-btn:not(.active) .tab-count{background:var(--line);color:var(--text)}
    .tab-pane{display:none}
    .tab-pane.active{display:block}

    /* Forms & Inputs — exact match with Studio inputs */
    .sec-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}
    .sec-head h2{margin:0;font-size:15.5px;font-weight:800;color:var(--text)}
    .form-grid-4{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
    .form-grid-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:12px}
    label.field{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--muted);font-weight:600}
    .req{color:var(--danger);margin-right:3px}
    input:not([type=checkbox]):not([type=file]),select,textarea{width:100%;border:1px solid var(--line-2);background:var(--bg);color:var(--text);border-radius:9px;padding:8px 11px;font-size:12.8px;outline:none;transition:border-color .15s,box-shadow .15s}
    input:focus,select:focus,textarea:focus{border-color:var(--a1);box-shadow:0 0 0 3px color-mix(in srgb,var(--a1) 20%,transparent)}
    .ltr{direction:ltr;text-align:left;font-family:Consolas,"Courier New",monospace;letter-spacing:.35px}

    /* Module Cards */
    .mod-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:12px;margin-top:12px}
    .mod-card{background:var(--surface-2);border:1px solid var(--line-2);border-radius:12px;padding:13px 15px;display:flex;flex-direction:column;gap:9px;transition:border-color .15s}
    .mod-card:hover{border-color:color-mix(in srgb,var(--a1) 55%,var(--line-2))}
    .mod-card-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
    .mod-card-title{font-weight:800;font-size:13.2px;color:var(--text)}
    .mod-card-desc{font-size:11.5px;color:var(--muted);margin-top:-4px}
    .quick-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center}

    /* Issued Token Result Box */
    .result-box{margin-top:16px;padding:15px 17px;border-radius:12px;background:color-mix(in srgb,#10b981 9%,var(--surface));border:1.5px solid #10b98166}
    .preview-callout{margin-top:16px;padding:13px 15px;border-radius:11px;background:color-mix(in srgb,var(--a1) 8%,var(--surface));border:1px dashed color-mix(in srgb,var(--a1) 48%,var(--line-2))}

    /* Filters & Tables */
    .filter-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
    .filter-chip{padding:5px 12px;border-radius:999px;font-size:11.8px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--muted);cursor:pointer;font-weight:600}
    .filter-chip.active{background:color-mix(in srgb,var(--a1) 18%,var(--surface-2));color:var(--a1);border-color:var(--a1);font-weight:800}
    .table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:var(--surface)}
    table{width:100%;border-collapse:collapse;font-size:12.5px}
    th,td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:right;vertical-align:middle}
    th{color:var(--muted);font-weight:800;font-size:11.8px;background:var(--surface-2);white-space:nowrap}
    tr:last-child td{border-bottom:none}
    tr:hover td{background:color-mix(in srgb,var(--a1) 4%,transparent)}
    .mod-mini-list{display:flex;gap:5px;flex-wrap:wrap}
    .mod-mini{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;border:1px solid var(--line-2);white-space:nowrap}
    .mod-mini.st-lifetime,.mod-mini.st-active{background:color-mix(in srgb,#10b981 13%,var(--surface-2));color:#34d399;border-color:#10b98155}
    body.light .mod-mini.st-lifetime,body.light .mod-mini.st-active{color:#047857}
    .mod-mini.st-expiring{background:color-mix(in srgb,#fbbf24 14%,var(--surface-2));color:#fbbf24;border-color:#fbbf2466}
    body.light .mod-mini.st-expiring{color:#b45309}
    .mod-mini.st-expired{background:color-mix(in srgb,#fb7185 13%,var(--surface-2));color:#fb7185;border-color:#fb718555}
    body.light .mod-mini.st-expired{color:#be123c}
    .mod-mini.st-none{color:var(--muted);background:var(--surface-2)}

    /* Dialogs (.dlg) & Confirmation Modal — exact match with Studio #appModalDialog */
    dialog.dlg{width:min(540px,calc(100vw - 24px));border:1px solid var(--line-2);border-radius:16px;background:var(--surface);color:var(--text);padding:18px;box-shadow:var(--shadow)}
    dialog.dlg::backdrop{background:#05070cb5;backdrop-filter:blur(5px)}
    .dialog-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
    .dialog-head h3{margin:0;font-size:15.5px;font-weight:800}
    .app-modal-title-wrap{display:flex;align-items:center;gap:10px}
    .app-modal-badge{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;background:color-mix(in srgb,var(--warning) 18%,var(--surface-2));color:var(--warning);border:1px solid color-mix(in srgb,var(--warning) 45%,var(--line-2))}
    .app-modal-message{margin:4px 0 16px;font-size:13px;line-height:1.9;color:var(--text);white-space:pre-line}
    .dialog-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:16px}

    /* Bottom-Centered Toast — exact match with Studio #toast */
    .toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);z-index:999;padding:9px 18px;border-radius:999px;background:var(--surface-2);border:1px solid var(--a1);box-shadow:var(--shadow);font-size:12.5px;font-weight:700;color:var(--text);display:none;max-width:min(92vw,680px);text-align:center}
    .toast.err{border-color:var(--danger);background:color-mix(in srgb,var(--danger) 16%,var(--surface-2));color:var(--danger)}
    ::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:var(--line-2);border-radius:99px}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <img class="logo" src="/assets/icon128.png" alt="">
      <div>
        <h1>H&amp;Y Warehouse <span class="ver">__APP_VERSION_FA__ · پنل فروشنده</span></h1>
        <span class="brand-sub">مدیریت کلید مادر ۲۵۶ بایتی، بانک مشتریان و صدور لایسنس ماژولار آفلاین</span>
      </div>
    </div>
    <div class="topbar-actions">
      <button type="button" id="openSetupTabHeroBtn" class="bt setup-top-btn" title="تعریف کلید مادر اختصاصی و اطلاعات تماس داخل فایل EXE">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.7M8 12.5v1.7M1.8 8h1.7M12.5 8h1.7M3.6 3.6l1.2 1.2M11.2 11.2l1.2 1.2M12.4 3.6l-1.2 1.2M4.8 11.2l-1.2 1.2"/></svg>
        <span>تنظیم کلید مادر و اطلاعات EXE</span>
      </button>
      <button class="bt success" id="selfActivateBtn" type="button" title="فعال‌سازی دائمی هر ۳ ماژول روی همین کامپیوتر شما">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 4.3 6.5 11 2.8 7.3"/></svg>
        <span>فعال‌سازی دائمی سیستم خودم</span>
      </button>
      <button class="bt" id="backupKeyBtn" type="button" title="دانلود فایل پشتیبان کلید مادر ۲۵۶ بایتی و لیست مشتریان">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.2v7.6M5.2 7l2.8 2.8L10.8 7M2.6 12.2v1.3h10.8v-1.3"/></svg>
        <span>پشتیبان کلید و مشتریان</span>
      </button>
      <label class="bt" style="margin:0;cursor:pointer" title="بازیابی فایل پشتیبان قبلی (.seller-key.json)">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 10.2V2.6M5.2 5.4 8 2.6l2.8 2.8M2.6 12.2v1.3h10.8v-1.3"/></svg>
        <span>بازیابی پشتیبان</span>
        <input id="restoreKeyInput" type="file" accept=".json,application/json" hidden>
      </label>
      <button class="bt" id="sellerThemeBtn" type="button" title="تغییر تم روشن / تیره هماهنگ با برنامهٔ اصلی">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M12.8 9.8A5.4 5.4 0 0 1 6.2 3.2a5.5 5.5 0 1 0 6.6 6.6Z"/></svg>
        <span id="sellerThemeLabel">تم روشن / تیره</span>
      </button>
    </div>
  </header>

  <div class="shell">
    <section class="panel status-strip">
      <div>
        <div class="status-strip-pills">
          <span class="pill pill-ok"><span class="pill-dot" aria-hidden="true"></span><span id="keyBadge">در حال بررسی کلید مادر…</span></span>
          <span class="pill pill-info" id="schemeBadge">کلید مادر ۲۵۶ بایتی + Ed25519</span>
          <span class="pill pill-warn" id="thisPcBadge">کد سیستم شما: …</span>
        </div>
        <p class="status-strip-note">
          کلید مادر ۲۵۶ بایتی (۲۰۴۸ بیت) و کلید خصوصی امضای دیجیتال فقط روی سیستم خودتان نگهداری می‌شود و هرگز وارد پوشهٔ <code>dist</code> یا فایل نصاب <code>.exe</code> مشتری نمی‌شود.
        </p>
        <div id="keyAlert" class="key-alert" hidden></div>
      </div>
    </section>

    <section class="kpi-grid">
      <div class="kpi-card kpi-info">
        <span class="kpi-label">کل مشتریان ثبت‌شده</span>
        <span class="kpi-val" id="kpiTotalCust">۰</span>
      </div>
      <div class="kpi-card kpi-ok">
        <span class="kpi-label">مشتریان دارای لایسنس فعال</span>
        <span class="kpi-val" id="kpiActiveCust">۰</span>
      </div>
      <div class="kpi-card kpi-warn">
        <span class="kpi-label">نزدیک به انقضا (کمتر از ۷ روز)</span>
        <span class="kpi-val" id="kpiExpiringCust">۰</span>
      </div>
      <div class="kpi-card kpi-danger">
        <span class="kpi-label">منقضی‌شده (آمادهٔ تماس و تمدید)</span>
        <span class="kpi-val" id="kpiExpiredCust">۰</span>
      </div>
    </section>

    <nav class="tabs-bar" role="tablist" aria-label="بخش‌های پنل فروشنده">
      <button class="tab-btn active" type="button" data-tab="issue">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="5.5" cy="8.5" r="2.8"/><path d="M8 7.5h6M11.5 7.5v2.3M13.5 7.5v1.8"/></svg>
        <span>صدور لایسنس جدید</span>
      </button>
      <button class="tab-btn" type="button" data-tab="customers">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.2" cy="5.5" r="2.3"/><path d="M2.2 13a4 4 0 0 1 8 0M11 4.2a2 2 0 0 1 0 3.8M13.8 13a3.3 3.3 0 0 0-2.5-3.1"/></svg>
        <span>لیست کاربران و مشتریان</span>
        <span class="tab-count" id="tabCustCount">۰</span>
      </button>
      <button class="tab-btn" type="button" data-tab="history">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M8 4.8v3.5l2.4 1.5"/></svg>
        <span>تاریخچهٔ کلیدهای صادرشده</span>
        <span class="tab-count" id="tabHistCount">۰</span>
      </button>
      <button class="tab-btn" type="button" data-tab="setup">
        <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.9 13 4v3.8c0 3.2-2.1 5.4-5 6.3-2.9-.9-5-3.1-5-6.3V4l5-2.1Z"/></svg>
        <span>کلید مادر و اطلاعات داخل EXE</span>
      </button>
    </nav>

    <!-- TAB 1: ISSUE LICENSE -->
    <section id="pane-issue" class="tab-pane active">
      <div class="panel">
        <div class="sec-head">
          <h2>مشخصات خریدار و صدور کلید لایسنس ماژولار</h2>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <select id="quickFillCustomer" style="width:auto;min-width:255px">
              <option value="">انتخاب سریع از مشتریان قبلی (تمدید)…</option>
            </select>
            <button type="button" class="bt sm" id="clearIssueFormBtn">پاک‌کردن فرم</button>
          </div>
        </div>

        <input type="hidden" id="custIdHidden" value="">
        <div class="form-grid-4">
          <label class="field">
            <span>نام مشتری <span class="req">*</span></span>
            <input id="custFirstName" placeholder="مثلاً: علی" autocomplete="off" required>
          </label>
          <label class="field">
            <span>نام خانوادگی مشتری <span class="req">*</span></span>
            <input id="custLastName" placeholder="مثلاً: محمدی" autocomplete="off" required>
          </label>
          <label class="field">
            <span>شماره موبایل <span class="req">*</span></span>
            <input id="custPhone" class="ltr" placeholder="09123456789" autocomplete="off" required>
          </label>
          <label class="field">
            <span>کد سیستم مشتری (System Code) <span class="req">*</span></span>
            <input id="custHwid" class="ltr" placeholder="CS4-XXXX-XXXX-XXXX-XXXX" autocomplete="off" required>
          </label>
        </div>

        <div class="form-grid-2">
          <label class="field">
            <span>یادداشت فروشنده (اختیاری — آیدی تلگرام، شماره سفارش، مبلغ و…)</span>
            <input id="custNote" placeholder="مثلاً: تلگرام @ali_m — پرداخت کارت‌به‌کارت" autocomplete="off">
          </label>
        </div>

        <div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)">
          <div class="sec-head" style="margin-bottom:10px">
            <strong style="font-size:13.5px;color:var(--a2)">تعیین وضعیت و مدت اعتبار هر یک از ۴ بخش نرم‌افزار:</strong>
            <div class="quick-bar">
              <button type="button" class="bt sm" data-quick="all:lifetime">هر ۴ بخش دائمی</button>
              <button type="button" class="bt sm" data-quick="all:sub:30">هر ۴ بخش ۱ ماهه (۳۰ روز)</button>
              <button type="button" class="bt sm" data-quick="all:sub:365">هر ۴ بخش ۱ ساله</button>
              <button type="button" class="bt sm" data-quick="only:entry">فقط ورود قطعه (۳۰ روز)</button>
              <button type="button" class="bt sm" data-quick="only:withdraw">فقط برداشت قطعه (۳۰ روز)</button>
              <button type="button" class="bt sm" data-quick="only:inventory">فقط موجودی و آمار (۳۰ روز)</button>
              <button type="button" class="bt sm" data-quick="only:projects">فقط پروژه‌ها (۳۰ روز)</button>
            </div>
          </div>

          <div class="mod-cards">
            <div class="mod-card">
              <div class="mod-card-head"><span class="mod-card-title">۱. ورود قطعه</span></div>
              <span class="mod-card-desc">ثبت، ویرایش و جستجوی قطعات و رسیدهای ورود</span>
              <select id="plan_entry" class="mod-select" data-mod="entry">
                <option value="lifetime" selected>فعال — دائمی (مادام‌العمر)</option>
                <option value="sub:30">فعال — ۱ ماهه (۳۰ روز)</option>
                <option value="sub:90">فعال — ۳ ماهه (۹۰ روز)</option>
                <option value="sub:180">فعال — ۶ ماهه (۱۸۰ روز)</option>
                <option value="sub:365">فعال — ۱ ساله (۳۶۵ روز)</option>
                <option value="trial:3">فعال — آزمایشی ۳ روزه</option>
                <option value="custom">فعال — تعداد روز دلخواه…</option>
                <option value="none">غیرفعال در این کلید</option>
              </select>
              <input id="days_entry" type="number" min="1" max="3650" value="30" placeholder="تعداد روز دلخواه" style="display:none">
            </div>

            <div class="mod-card">
              <div class="mod-card-head"><span class="mod-card-title">۲. برداشت قطعه</span></div>
              <span class="mod-card-desc">ثبت خروج قطعات از انبار و حواله‌های برداشت</span>
              <select id="plan_withdraw" class="mod-select" data-mod="withdraw">
                <option value="lifetime" selected>فعال — دائمی (مادام‌العمر)</option>
                <option value="sub:30">فعال — ۱ ماهه (۳۰ روز)</option>
                <option value="sub:90">فعال — ۳ ماهه (۹۰ روز)</option>
                <option value="sub:180">فعال — ۶ ماهه (۱۸۰ روز)</option>
                <option value="sub:365">فعال — ۱ ساله (۳۶۵ روز)</option>
                <option value="trial:3">فعال — آزمایشی ۳ روزه</option>
                <option value="custom">فعال — تعداد روز دلخواه…</option>
                <option value="none">غیرفعال در این کلید</option>
              </select>
              <input id="days_withdraw" type="number" min="1" max="3650" value="30" placeholder="تعداد روز دلخواه" style="display:none">
            </div>

            <div class="mod-card">
              <div class="mod-card-head"><span class="mod-card-title">۳. موجودی و آمار</span></div>
              <span class="mod-card-desc">گزارش موجودی انبار، آمار، کسری و سفارش‌ها</span>
              <select id="plan_inventory" class="mod-select" data-mod="inventory">
                <option value="lifetime" selected>فعال — دائمی (مادام‌العمر)</option>
                <option value="sub:30">فعال — ۱ ماهه (۳۰ روز)</option>
                <option value="sub:90">فعال — ۳ ماهه (۹۰ روز)</option>
                <option value="sub:180">فعال — ۶ ماهه (۱۸۰ روز)</option>
                <option value="sub:365">فعال — ۱ ساله (۳۶۵ روز)</option>
                <option value="trial:3">فعال — آزمایشی ۳ روزه</option>
                <option value="custom">فعال — تعداد روز دلخواه…</option>
                <option value="none">غیرفعال در این کلید</option>
              </select>
              <input id="days_inventory" type="number" min="1" max="3650" value="30" placeholder="تعداد روز دلخواه" style="display:none">
            </div>

            <div class="mod-card">
              <div class="mod-card-head"><span class="mod-card-title">۴. پروژه‌ها</span></div>
              <span class="mod-card-desc">تعریف پروژه، BOM و کسر گروهی قطعات پروژه</span>
              <select id="plan_projects" class="mod-select" data-mod="projects">
                <option value="lifetime" selected>فعال — دائمی (مادام‌العمر)</option>
                <option value="sub:30">فعال — ۱ ماهه (۳۰ روز)</option>
                <option value="sub:90">فعال — ۳ ماهه (۹۰ روز)</option>
                <option value="sub:180">فعال — ۶ ماهه (۱۸۰ روز)</option>
                <option value="sub:365">فعال — ۱ ساله (۳۶۵ روز)</option>
                <option value="trial:3">فعال — آزمایشی ۳ روزه</option>
                <option value="custom">فعال — تعداد روز دلخواه…</option>
                <option value="none">غیرفعال در این کلید</option>
              </select>
              <input id="days_projects" type="number" min="1" max="3650" value="30" placeholder="تعداد روز دلخواه" style="display:none">
            </div>
          </div>
        </div>

        <div style="margin-top:18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <button class="bt primary" id="issueBtn" type="button" style="padding:9px 20px;font-size:13.2px">
            <svg class="btn-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 4.3 6.5 11 2.8 7.3"/></svg>
            <span>ثبت مشتری و صدور کلید لایسنس امضاشده</span>
          </button>
          <span style="font-size:12px;color:var(--muted)">پس از صدور، نام، نام خانوادگی و موبایل مشتری خودکار در «لیست کاربران» ذخیره می‌شود.</span>
        </div>

        <div id="issuedResult" class="result-box" style="display:none">
          <div style="font-size:13px;color:#34d399;font-weight:800;margin-bottom:8px" id="issuedMeta"></div>
          <textarea id="issuedToken" class="ltr" rows="3" readonly style="width:100%"></textarea>
          <div style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap">
            <button class="bt primary" id="copyTokenBtn" type="button">کپی کلید لایسنس</button>
            <button class="bt success" id="copyReadyMsgBtn" type="button">کپی پیام آمادهٔ ارسال برای مشتری (تلگرام / واتساپ / پیامک)</button>
          </div>
        </div>

        <div style="margin-top:22px;padding-top:16px;border-top:1px dashed var(--line)">
          <div class="sec-head" style="margin-bottom:8px">
            <strong style="font-size:13px;color:var(--a2)">کد بازنشانی رمز ورود مشتری (فقط پشتیبانی — در برنامه به کاربر نشان داده نمی‌شود)</strong>
          </div>
          <p style="font-size:12px;color:var(--muted);margin:0 0 10px">
            برای مشتریِ لایسنس‌داری که رمز ورودش را فراموش کرده و کلید و کد بازیابی هم ندارد. این کد فقط رمز عبور «مدیر اصلی» برنامه را بازنشانی می‌کند
            (نه فعال‌سازی ماژول، نه تمدید)، یک‌بارمصرف است و پس از پایان مهلتش باطل می‌شود و فقط با کد سیستم همان مشتری کار می‌کند.
          </p>
          <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
            <label class="field" style="flex:1 1 260px">
              <span>کد سیستم مشتری</span>
              <input id="resetHwid" class="ltr" placeholder="CS4-XXXX-XXXX-XXXX-XXXX" autocomplete="off">
            </label>
            <label class="field" style="flex:0 1 150px">
              <span>اعتبار (ساعت)</span>
              <input id="resetTtl" class="ltr" type="number" min="1" max="720" value="24">
            </label>
            <button class="bt" id="issueResetBtn" type="button">صدور کد بازنشانی رمز</button>
          </div>
          <div id="resetResult" class="result-box" style="display:none;margin-top:10px">
            <div style="font-size:12.5px;color:#34d399;font-weight:800;margin-bottom:8px" id="resetMeta"></div>
            <textarea id="resetToken" class="ltr" rows="3" readonly style="width:100%"></textarea>
            <div style="margin-top:10px">
              <button class="bt primary" id="copyResetTokenBtn" type="button">کپی کد بازنشانی</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 2: CUSTOMERS CRM -->
    <section id="pane-customers" class="tab-pane">
      <div class="panel">
        <div class="sec-head">
          <h2>بانک اطلاعات کاربران و مشتریان</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="bt" id="addCustomerManualBtn">+ ثبت مشتری جدید بدون صدور آنی</button>
            <button type="button" class="bt primary" id="exportCsvBtn">خروجی اکسل (CSV)</button>
          </div>
        </div>

        <div class="filter-bar">
          <input id="custSearchBox" placeholder="جستجوی نام، نام خانوادگی، شماره موبایل، کد سیستم یا یادداشت…" style="min-width:280px;flex:1">
          <button type="button" class="filter-chip active" data-cfilter="all">همه</button>
          <button type="button" class="filter-chip" data-cfilter="active">دارای لایسنس فعال</button>
          <button type="button" class="filter-chip" data-cfilter="expiring">نزدیک به انقضا</button>
          <button type="button" class="filter-chip" data-cfilter="expired">منقضی‌شده</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>نام و نام خانوادگی</th>
                <th>شماره موبایل</th>
                <th>کد(های) سیستم</th>
                <th>وضعیت لحظه‌ای ماژول‌ها</th>
                <th>کلیدها</th>
                <th>عملیات سریع</th>
              </tr>
            </thead>
            <tbody id="customersBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 3: ISSUED KEYS HISTORY -->
    <section id="pane-history" class="tab-pane">
      <div class="panel">
        <div class="sec-head">
          <h2>تاریخچهٔ کامل کلیدهای صادرشده</h2>
          <input id="searchBox" placeholder="جستجوی نام، موبایل یا کد سیستم…" style="width:auto;min-width:280px">
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>تاریخ صدور</th>
                <th>مشتری</th>
                <th>شماره موبایل</th>
                <th>ماژول‌ها و اعتبار</th>
                <th>کد سیستم</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody id="historyBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 4: MASTER KEY & PRE-EXE VENDOR CONTACT SETUP -->
    <section id="pane-setup" class="tab-pane">
      <div class="panel" style="margin-bottom:14px">
        <div class="sec-head">
          <h2>۱. تعریف یا تغییر کلید مادر ۲۵۶ بایتی شما (قبل از ساخت فایل EXE)</h2>
          <span class="pill pill-ok" id="setupFpPill">شناسهٔ فعلی: …</span>
        </div>
        <p style="font-size:12.5px;color:var(--muted);margin:0 0 14px">
          شما می‌توانید <strong>خودتان هر کلید یا عبارت رمزی دلخواه</strong> (حداقل ۱۶ کاراکتر — مثلاً یک جمله یا رمز طولانی شخصی، و یا ۵۱۲ کاراکتر هگز ۲۵۶ بایتی) به برنامه بدهید، یا با دکمهٔ زیر یک کلید تصادفی ۲۵۶ بایتی بسازید. به محض زدن «ثبت کلید مادر»، کلید خصوصی فقط روی سیستم خودتان ذخیره می‌شود و کلید عمومی تأیید خودکار در کدهای برنامه قرار می‌گیرد تا هنگام اجرای <code>scripts/build/build_windows_offline.bat</code> داخل فایل <code>.exe</code> پخته شود.
        </p>

        <div class="form-grid-2" style="margin-top:0;margin-bottom:12px">
          <label class="field">
            <span>کلید عمومی فعلی داخل برنامه (PUBLIC_VERIFY_KEY — بی‌خطر برای قرارگیری در EXE):</span>
            <input id="currentPublicKeyBox" class="ltr" readonly>
          </label>
          <label class="field">
            <span>کلید مادر ۲۵۶ بایتی فعلی شما (محرمانه — فقط روی سیستم شما):</span>
            <div style="display:flex;gap:6px">
              <input id="currentMasterHexBox" class="ltr" value="••••••••••••••••••••••••••••••••" readonly style="flex:1">
              <button type="button" id="revealCurrentMasterBtn" class="bt sm">نمایش و کپی</button>
            </div>
          </label>
        </div>

        <label class="field">
          <span>ورود دستی کلید مادر دلخواه خودتان (عبارت رمزی اختصاصی حداقل ۱۶ کاراکتری، یا ۵۱۲ کاراکتر هگز ۲۵۶ بایتی):</span>
          <textarea id="customMasterInput" class="ltr" rows="3" placeholder="اینجا کلید مادر یا رمز طولانی اختصاصی خودتان را بنویسید، یا دکمهٔ «ساخت پیشنهادی کلید ۲۵۶ بایتی تصادفی» را بزنید…"></textarea>
        </label>

        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button type="button" class="bt" id="genRandomMasterBtn">ساخت پیشنهادی کلید ۲۵۶ بایتی تصادفی در کادر بالا</button>
          <button type="button" class="bt primary" id="saveCustomMasterBtn">ثبت این کلید مادر و همگام‌سازی برای ساخت EXE</button>
        </div>
      </div>

      <div class="panel">
        <div class="sec-head">
          <h2>۲. ویرایش اطلاعات تماس، پیام‌رسان‌ها و سایت داخل نرم‌افزار مشتری (قبل از ساخت EXE)</h2>
          <span class="pill pill-info">ذخیره در vendor_contact.json و هستهٔ EXE</span>
        </div>
        <p style="font-size:12.5px;color:var(--muted);margin:0 0 14px">
          هر اطلاعاتی که در کادرهای زیر وارد و ذخیره کنید، مستقیماً در صفحهٔ قفل و پنجرهٔ لایسنس برنامهٔ مشتری نمایش داده می‌شود (هر کادری را هم که خالی بگذارید، به صورت خودکار در برنامهٔ مشتری مخفی می‌ماند). پس از ذخیره، کافی است <code>scripts/build/build_windows_offline.bat</code> را اجرا کنید تا فایل نصاب <code>.exe</code> دقیقاً با همین مشخصات ساخته شود.
        </p>

        <div class="form-grid-4">
          <label class="field">
            <span>شماره تماس فروش و پشتیبانی <span class="req">*</span></span>
            <input id="vcSupportPhone" class="ltr" placeholder="09126368924">
          </label>
          <label class="field">
            <span>شماره یا آیدی واتساپ (اختیاری)</span>
            <input id="vcWhatsapp" class="ltr" placeholder="09126368924">
          </label>
          <label class="field">
            <span>آیدی یا لینک تلگرام (اختیاری)</span>
            <input id="vcTelegram" class="ltr" placeholder="@YourTelegramID">
          </label>
          <label class="field">
            <span>پیام‌رسان داخلی — ایتا / بله / روبیکا (اختیاری)</span>
            <input id="vcDomestic" placeholder="مثلاً: ایتا @YourID">
          </label>
        </div>

        <div class="form-grid-2">
          <label class="field">
            <span>ساعات پاسخ‌گویی پشتیبانی (اختیاری)</span>
            <input id="vcHours" placeholder="مثلاً: پاسخ‌گویی همه‌روزه از ساعت ۹ صبح تا ۱۰ شب">
          </label>
          <label class="field">
            <span>آدرس وب‌سایت، کانال یا صفحهٔ تعرفه و خرید (اختیاری)</span>
            <input id="vcWebsite" class="ltr" placeholder="https://your-site.ir">
          </label>
        </div>

        <div style="margin-top:12px">
          <label class="field">
            <span>توضیح کوتاه تکمیلی برای خریدار در صفحهٔ لایسنس (اختیاری)</span>
            <input id="vcNote" placeholder="مثلاً: برای دریافت آنی لایسنس، «متن آمادهٔ سفارش» را کپی کرده و در تلگرام یا واتساپ بفرستید.">
          </label>
        </div>

        <div class="preview-callout">
          <strong style="font-size:12px;color:var(--a2);display:block;margin-bottom:6px">پیش‌نمایش زنده در نرم‌افزار مشتری:</strong>
          <div id="vcLivePreview" style="font-size:12.5px;color:var(--text);display:flex;flex-direction:column;gap:4px"></div>
        </div>

        <div style="margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap">
          <button type="button" class="bt success" id="saveVendorContactBtn" style="padding:9px 20px;font-size:13.2px">ذخیرهٔ اطلاعات تماس در برنامه (آماده برای ساخت EXE)</button>
        </div>
      </div>
    </section>
  </div>

  <!-- Edit / Add Customer Modal -->
  <dialog id="custEditModal" class="dlg">
    <div class="dialog-head">
      <h3 id="custModalTitle">ویرایش مشخصات مشتری</h3>
      <button id="modalCloseXBtn" class="bt icon-close" type="button" aria-label="بستن">×</button>
    </div>
    <input type="hidden" id="modalCustId">
    <div style="display:flex;flex-direction:column;gap:10px">
      <label class="field"><span>نام <span class="req">*</span></span><input id="modalFirstName"></label>
      <label class="field"><span>نام خانوادگی <span class="req">*</span></span><input id="modalLastName"></label>
      <label class="field"><span>شماره موبایل <span class="req">*</span></span><input id="modalPhone" class="ltr" placeholder="09123456789"></label>
      <label class="field"><span>کد سیستم (اختیاری)</span><input id="modalHwid" class="ltr" placeholder="CS4-XXXX-XXXX-XXXX-XXXX"></label>
      <label class="field"><span>یادداشت فروشنده</span><input id="modalNote"></label>
    </div>
    <div class="dialog-actions">
      <button type="button" class="bt" id="modalCancelBtn">انصراف</button>
      <button type="button" class="bt primary" id="modalSaveBtn">ذخیرهٔ اطلاعات مشتری</button>
    </div>
  </dialog>

  <!-- Themed Confirmation Modal (matches Studio #appModalDialog — zero native confirm) -->
  <dialog id="sellerConfirmDialog" class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="sellerConfirmTitle" aria-describedby="sellerConfirmMessage">
    <div class="dialog-head">
      <div class="app-modal-title-wrap">
        <span class="app-modal-badge" aria-hidden="true">؟</span>
        <h3 id="sellerConfirmTitle">تأیید عملیات</h3>
      </div>
      <button id="sellerConfirmClose" class="bt icon-close" type="button" aria-label="بستن">×</button>
    </div>
    <p id="sellerConfirmMessage" class="app-modal-message" dir="rtl"></p>
    <div class="dialog-actions">
      <button id="sellerConfirmCancel" class="bt" type="button">انصراف</button>
      <button id="sellerConfirmAccept" class="bt primary" type="button">تأیید</button>
    </div>
  </dialog>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script>
    const SECRET = new URLSearchParams(location.search).get('secret') || '';
    const THEME_STORAGE_KEY = 'hy-warehouse-seller-theme';
    let SUPPORT_PHONE = '09126368924';
    let vendorContact = {};
    const MODS = ['entry', 'withdraw', 'inventory', 'projects'];
    const SHORT_MOD = { entry: 'ورود قطعه', withdraw: 'برداشت قطعه', inventory: 'موجودی و آمار', projects: 'پروژه‌ها' };
    let historyItems = [];
    let customerItems = [];
    let custFilter = 'all';
    let lastIssued = null;
    let confirmResolver = null;
    const $ = (id) => document.getElementById(id);

    function applyTheme(mode) {
      const isLight = mode === 'light';
      document.body.classList.toggle('light', isLight);
      $('sellerThemeLabel').textContent = isLight ? 'تم تیره' : 'تم روشن';
    }
    try {
      applyTheme(localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark');
    } catch { applyTheme('dark'); }
    $('sellerThemeBtn').addEventListener('click', () => {
      const next = document.body.classList.contains('light') ? 'dark' : 'light';
      applyTheme(next);
      try { localStorage.setItem(THEME_STORAGE_KEY, next); } catch {}
    });

    function sellerConfirm(message, { title = 'تأیید عملیات', confirmText = 'تأیید', danger = false } = {}) {
      const dlg = $('sellerConfirmDialog');
      $('sellerConfirmTitle').textContent = title;
      $('sellerConfirmMessage').textContent = message;
      const okBtn = $('sellerConfirmAccept');
      okBtn.textContent = confirmText;
      okBtn.className = danger ? 'bt danger-solid' : 'bt primary';
      return new Promise((resolve) => {
        confirmResolver = resolve;
        if (!dlg.open) dlg.showModal();
        okBtn.focus();
      });
    }
    function closeSellerConfirm(accepted) {
      const dlg = $('sellerConfirmDialog');
      if (dlg.open) dlg.close();
      if (confirmResolver) {
        const fn = confirmResolver;
        confirmResolver = null;
        fn(Boolean(accepted));
      }
    }
    $('sellerConfirmAccept').onclick = () => closeSellerConfirm(true);
    $('sellerConfirmCancel').onclick = () => closeSellerConfirm(false);
    $('sellerConfirmClose').onclick = () => closeSellerConfirm(false);
    $('sellerConfirmDialog').addEventListener('cancel', (ev) => { ev.preventDefault(); closeSellerConfirm(false); });

    function toFaNum(n) {
      return Number(n || 0).toLocaleString('fa-IR');
    }

    function escapeHtml(str) {
      return String(str == null ? '' : str).replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[ch]));
    }

    function notify(msg, err = false) {
      const el = $('toast'); el.textContent = msg;
      el.className = err ? 'toast err' : 'toast'; el.style.display = 'block';
      clearTimeout(notify._t); notify._t = setTimeout(() => { el.style.display = 'none'; }, 3600);
    }

    async function callApi(path, method = 'GET', body = null) {
      const res = await fetch(path, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-Seller-Secret': SECRET, 'X-Panel-Tab': PANEL_TAB_ID },
        body: body ? JSON.stringify(body) : null,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'خطا در عملیات');
      return data;
    }

    function switchTab(tabId) {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
      document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === 'pane-' + tabId));
    }
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    $('openSetupTabHeroBtn').onclick = () => switchTab('setup');

    function syncCustomDaysVisibility() {
      for (const m of MODS) {
        $('days_' + m).style.display = $('plan_' + m).value === 'custom' ? 'block' : 'none';
      }
    }
    document.querySelectorAll('.mod-select').forEach((sel) => sel.addEventListener('change', syncCustomDaysVisibility));
    document.querySelectorAll('[data-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-quick') || '';
        if (q.startsWith('all:')) {
          const val = q.slice(4);
          MODS.forEach((m) => { $('plan_' + m).value = val; });
        } else if (q.startsWith('only:')) {
          const target = q.slice(5);
          MODS.forEach((m) => { $('plan_' + m).value = (m === target ? 'sub:30' : 'none'); });
        }
        syncCustomDaysVisibility();
      });
    });

    function collectModulesSpec() {
      const out = {};
      for (const m of MODS) {
        const preset = $('plan_' + m).value;
        if (preset === 'none') continue;
        if (preset === 'lifetime') out[m] = { plan: 'lifetime' };
        else if (preset.startsWith('sub:')) out[m] = { plan: 'subscription', days: Number(preset.split(':')[1]) };
        else if (preset.startsWith('trial:')) out[m] = { plan: 'trial', days: Number(preset.split(':')[1]) };
        else if (preset === 'custom') out[m] = { plan: 'subscription', days: Number($('days_' + m).value || 30) };
      }
      return out;
    }

    function buildReadyMessage(item) {
      const modLines = [];
      if (item.modules) {
        for (const m of MODS) {
          if (item.modules[m]) modLines.push(`  • ${item.modules[m].label}: ${item.modules[m].planLabel}`);
        }
      }
      const contactTail = [`📞 تماس و پشتیبانی: ${SUPPORT_PHONE}`];
      if (vendorContact.telegram) contactTail.push(`✈️ تلگرام: ${vendorContact.telegram}`);
      if (vendorContact.whatsapp) contactTail.push(`💬 واتساپ: ${vendorContact.whatsapp}`);
      if (vendorContact.domesticMessenger) contactTail.push(`📱 پیام‌رسان داخلی: ${vendorContact.domesticMessenger}`);
      if (vendorContact.website) contactTail.push(`🌐 وب‌سایت: ${vendorContact.website}`);
      return [
        `سلام ${item.holder || ''} عزیز، وقت بخیر 🌸`,
        `لایسنس رسمی برنامهٔ H&Y Warehouse برای سیستم شما صادر شد:`,
        `👤 نام خریدار: ${item.holder}`,
        item.phone ? `📱 شماره تماس ثبت‌شده: ${item.phone}` : null,
        `🖥 کد سیستم: ${item.hardwareId}`,
        `🧩 بخش‌های فعال‌شده و مدت اعتبار:`,
        ...(modLines.length ? modLines : [`  • ${item.planLabel}`]),
        ``,
        `🔑 کلید فعال‌سازی شما:`,
        item.token,
        ``,
        `در برنامه وارد بخش «لایسنس و رمز ورود» شوید، کلید بالا را جای‌گذاری کرده و دکمهٔ «فعال‌سازی لایسنس» را بزنید.`,
        ...contactTail,
      ].filter((x) => x !== null).join('\\n');
    }

    function prefillIssueFromCustomer(c) {
      $('custIdHidden').value = c.customerId || '';
      $('custFirstName').value = c.firstName || '';
      $('custLastName').value = c.lastName || '';
      $('custPhone').value = c.phone || '';
      $('custHwid').value = (c.hardwareIds && c.hardwareIds[0]) ? c.hardwareIds[0] : '';
      $('custNote').value = c.note || '';
      switchTab('issue');
      $('custFirstName').focus();
      notify(`مشخصات «${c.fullName}» برای صدور یا تمدید لایسنس بارگذاری شد.`);
    }

    $('clearIssueFormBtn').onclick = () => {
      $('custIdHidden').value = '';
      $('custFirstName').value = '';
      $('custLastName').value = '';
      $('custPhone').value = '';
      $('custHwid').value = '';
      $('custNote').value = '';
      $('quickFillCustomer').value = '';
    };

    $('quickFillCustomer').onchange = () => {
      const cid = $('quickFillCustomer').value;
      const found = customerItems.find((c) => c.customerId === cid);
      if (found) prefillIssueFromCustomer(found);
    };

    function renderQuickSelect() {
      const sel = $('quickFillCustomer');
      const prev = sel.value;
      sel.innerHTML = '<option value="">انتخاب سریع از مشتریان قبلی (تمدید)…</option>';
      for (const c of customerItems) {
        const opt = document.createElement('option');
        opt.value = c.customerId;
        opt.textContent = `${c.fullName} — ${c.phone}`;
        sel.appendChild(opt);
      }
      sel.value = prev;
    }

    function renderCustomers() {
      const q = ($('custSearchBox').value || '').trim().toLowerCase();
      const rows = customerItems.filter((c) => {
        if (custFilter !== 'all' && c.overallStatus !== custFilter) return false;
        if (!q) return true;
        const hay = [c.fullName, c.firstName, c.lastName, c.phone, c.note, ...(c.hardwareIds || [])].join(' ').toLowerCase();
        return hay.includes(q);
      });
      const tbody = $('customersBody');
      tbody.innerHTML = '';
      if (!rows.length) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="6" style="text-align:center;color:var(--muted);padding:24px">مشتری با این مشخصات یافت نشد.</td>';
        tbody.appendChild(tr);
        return;
      }
      for (const c of rows) {
        const tr = document.createElement('tr');

        const tdName = document.createElement('td');
        const strong = document.createElement('strong');
        strong.textContent = c.fullName || `${c.firstName} ${c.lastName}`;
        tdName.appendChild(strong);
        if (c.note) {
          const noteDiv = document.createElement('div');
          noteDiv.style.cssText = 'font-size:11.5px;color:var(--muted);margin-top:2px';
          noteDiv.textContent = c.note;
          tdName.appendChild(noteDiv);
        }

        const tdPhone = document.createElement('td');
        tdPhone.className = 'ltr';
        tdPhone.textContent = c.phone || '—';

        const tdHw = document.createElement('td');
        tdHw.className = 'ltr';
        tdHw.style.fontSize = '12px';
        tdHw.textContent = (c.hardwareIds && c.hardwareIds.length) ? c.hardwareIds.join(' , ') : '—';

        const tdMods = document.createElement('td');
        const wrap = document.createElement('div');
        wrap.className = 'mod-mini-list';
        for (const m of MODS) {
          const info = (c.modulesLive && c.modulesLive[m]) || { state: 'none', text: '—' };
          const sp = document.createElement('span');
          sp.className = 'mod-mini st-' + info.state;
          sp.textContent = `${SHORT_MOD[m]}: ${info.text}`;
          wrap.appendChild(sp);
        }
        tdMods.appendChild(wrap);

        const tdCount = document.createElement('td');
        tdCount.textContent = toFaNum(c.issuedCount || 0);

        const tdAct = document.createElement('td');
        const actWrap = document.createElement('div');
        actWrap.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';

        const renewBtn = document.createElement('button');
        renewBtn.className = 'bt sm success';
        renewBtn.textContent = 'تمدید / صدور کلید';
        renewBtn.onclick = () => prefillIssueFromCustomer(c);

        const editBtn = document.createElement('button');
        editBtn.className = 'bt sm';
        editBtn.textContent = 'ویرایش';
        editBtn.onclick = () => openCustomerModal(c);

        const delBtn = document.createElement('button');
        delBtn.className = 'bt sm danger';
        delBtn.textContent = 'حذف';
        delBtn.onclick = async () => {
          const confirmed = await sellerConfirm(
            `آیا از حذف «${c.fullName}» از بانک مشتریان مطمئن هستید؟`,
            { title: 'حذف مشتری از لیست', confirmText: 'بله، حذف شود', danger: true }
          );
          if (!confirmed) return;
          try {
            await callApi('/api/customer/delete', 'POST', { customer_id: c.customerId });
            await refreshInfo();
            notify('مشتری از لیست حذف شد.');
          } catch (e) { notify(e.message, true); }
        };

        actWrap.append(renewBtn, editBtn, delBtn);
        tdAct.appendChild(actWrap);
        tr.append(tdName, tdPhone, tdHw, tdMods, tdCount, tdAct);
        tbody.appendChild(tr);
      }
    }

    document.querySelectorAll('[data-cfilter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        custFilter = chip.getAttribute('data-cfilter') || 'all';
        document.querySelectorAll('[data-cfilter]').forEach((c) => c.classList.toggle('active', c === chip));
        renderCustomers();
      });
    });
    $('custSearchBox').oninput = renderCustomers;

    function openCustomerModal(cust = null) {
      $('custModalTitle').textContent = cust ? 'ویرایش مشخصات مشتری' : 'ثبت مشتری جدید';
      $('modalCustId').value = cust?.customerId || '';
      $('modalFirstName').value = cust?.firstName || '';
      $('modalLastName').value = cust?.lastName || '';
      $('modalPhone').value = cust?.phone || '';
      $('modalHwid').value = (cust?.hardwareIds && cust.hardwareIds[0]) ? cust.hardwareIds[0] : '';
      $('modalNote').value = cust?.note || '';
      $('custEditModal').showModal();
    }
    $('addCustomerManualBtn').onclick = () => openCustomerModal(null);
    $('modalCancelBtn').onclick = () => $('custEditModal').close();
    $('modalCloseXBtn').onclick = () => $('custEditModal').close();
    $('modalSaveBtn').onclick = async () => {
      try {
        await callApi('/api/customer/save', 'POST', {
          customer_id: $('modalCustId').value,
          first_name: $('modalFirstName').value,
          last_name: $('modalLastName').value,
          phone: $('modalPhone').value,
          hardware_id: $('modalHwid').value,
          note: $('modalNote').value,
        });
        $('custEditModal').close();
        await refreshInfo();
        notify('مشخصات مشتری ذخیره شد.');
      } catch (e) { notify(e.message, true); }
    };

    $('exportCsvBtn').onclick = async () => {
      try {
        const res = await fetch('/api/customers.csv', { headers: { 'X-Seller-Secret': SECRET, 'X-Panel-Tab': PANEL_TAB_ID } });
        if (!res.ok) throw new Error('خطا در دریافت خروجی اکسل');
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `HY-Warehouse-Customers-${new Date().toISOString().slice(0,10)}.csv`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        notify('فایل اکسل (CSV) لیست مشتریان دانلود شد.');
      } catch (e) { notify(e.message, true); }
    };

    function renderHistory() {
      const q = ($('searchBox').value || '').trim().toLowerCase();
      const rows = historyItems.filter((it) => {
        if (!q) return true;
        return [it.holder, it.firstName, it.lastName, it.phone, it.hardwareId, it.planLabel].join(' ').toLowerCase().includes(q);
      });
      const tbody = $('historyBody'); tbody.innerHTML = '';
      if (!rows.length) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="6" style="text-align:center;color:var(--muted);padding:24px">هنوز کلید لایسنسی صادر نشده است.</td>';
        tbody.appendChild(tr); return;
      }
      for (const item of rows) {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td'); td1.textContent = item.issuedIso || ''; td1.className = 'ltr'; td1.style.fontSize = '12px';
        const td2 = document.createElement('td'); td2.textContent = item.holder || '';
        const td3 = document.createElement('td'); td3.textContent = item.phone || '—'; td3.className = 'ltr';
        const td4 = document.createElement('td'); td4.textContent = item.planLabel || '';
        const td5 = document.createElement('td'); td5.textContent = item.hardwareId || ''; td5.className = 'ltr'; td5.style.fontSize = '12px';
        const td6 = document.createElement('td');
        const wrap = document.createElement('div'); wrap.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
        const btnKey = document.createElement('button'); btnKey.className = 'bt sm'; btnKey.textContent = 'کپی کلید';
        btnKey.onclick = async () => { await navigator.clipboard.writeText(item.token); notify('کلید لایسنس کپی شد.'); };
        const btnMsg = document.createElement('button'); btnMsg.className = 'bt sm success'; btnMsg.textContent = 'پیام آماده';
        btnMsg.onclick = async () => { await navigator.clipboard.writeText(buildReadyMessage(item)); notify('پیام آمادهٔ ارسال کپی شد.'); };
        wrap.append(btnKey, btnMsg);
        td6.appendChild(wrap);
        tr.append(td1, td2, td3, td4, td5, td6);
        tbody.appendChild(tr);
      }
    }

    function collectVendorForm() {
      return {
        supportPhone: ($('vcSupportPhone').value || '').trim(),
        whatsapp: ($('vcWhatsapp').value || '').trim(),
        telegram: ($('vcTelegram').value || '').trim(),
        domesticMessenger: ($('vcDomestic').value || '').trim(),
        supportHours: ($('vcHours').value || '').trim(),
        website: ($('vcWebsite').value || '').trim(),
        customNote: ($('vcNote').value || '').trim(),
      };
    }

    function updateVendorLivePreview() {
      const vc = collectVendorForm();
      const box = $('vcLivePreview');
      box.innerHTML = '';
      const addLine = (txt) => {
        const d = document.createElement('div');
        d.textContent = txt;
        box.appendChild(d);
      };
      addLine(`📞 تلفن دریافت و تمدید لایسنس: ${vc.supportPhone || '09126368924'}`);
      if (vc.whatsapp) addLine(`💬 واتساپ / پیامک: ${vc.whatsapp}`);
      if (vc.telegram) addLine(`✈️ تلگرام: ${vc.telegram}`);
      if (vc.domesticMessenger) addLine(`📱 پیام‌رسان داخلی: ${vc.domesticMessenger}`);
      if (vc.supportHours) addLine(`🕒 ساعات پاسخ‌گویی: ${vc.supportHours}`);
      if (vc.website) addLine(`🌐 وب‌سایت / خرید: ${vc.website}`);
      if (vc.customNote) addLine(`📌 راهنما: ${vc.customNote}`);
    }
    ['vcSupportPhone', 'vcWhatsapp', 'vcTelegram', 'vcDomestic', 'vcHours', 'vcWebsite', 'vcNote'].forEach((id) => {
      $(id).addEventListener('input', updateVendorLivePreview);
    });

    function populateSetupTab(info) {
      $('setupFpPill').textContent = `شناسهٔ فعلی: ${info.fingerprint}`;
      $('currentPublicKeyBox').value = info.publicKeyHex || '';
      const vc = info.vendorContact || {};
      vendorContact = vc;
      if (document.activeElement?.id?.startsWith('vc')) return;
      $('vcSupportPhone').value = vc.supportPhone || info.supportPhone || '09126368924';
      $('vcWhatsapp').value = vc.whatsapp || '';
      $('vcTelegram').value = vc.telegram || '';
      $('vcDomestic').value = vc.domesticMessenger || '';
      $('vcHours').value = vc.supportHours || '';
      $('vcWebsite').value = vc.website || '';
      $('vcNote').value = vc.customNote || '';
      updateVendorLivePreview();
    }

    $('revealCurrentMasterBtn').onclick = async () => {
      try {
        const data = await callApi('/api/master-secret');
        $('currentMasterHexBox').value = data.masterSecret256bHex;
        await navigator.clipboard.writeText(data.masterSecret256bHex);
        notify('کلید مادر ۲۵۶ بایتی فعلی نمایش داده شد و در کلیپ‌بورد کپی گردید.');
      } catch (e) { notify(e.message, true); }
    };

    $('genRandomMasterBtn').onclick = async () => {
      try {
        const data = await callApi('/api/random-master-key');
        $('customMasterInput').value = data.candidateHex;
        notify('یک کلید تصادفی ۲۵۶ بایتی در کادر قرار گرفت؛ برای اعمال نهایی، دکمهٔ «ثبت این کلید مادر» را بزنید.');
      } catch (e) { notify(e.message, true); }
    };

    $('saveCustomMasterBtn').onclick = async () => {
      const raw = ($('customMasterInput').value || '').trim();
      if (!raw) {
        notify('لطفاً کلید یا عبارت مادر دلخواه خودتان را وارد کنید (یا دکمهٔ ساخت تصادفی را بزنید).', true);
        $('customMasterInput').focus();
        return;
      }
      const confirmed = await sellerConfirm(
        'آیا مطمئن هستید که این کلید به عنوان کلید مادر اصلی شما ثبت و داخل کدهای برنامه (برای ساخت EXE) همگام‌سازی شود؟\\n\\nتوجه: اگر قبلاً با کلید دیگری لایسنس صادر کرده باشید، فایل EXE جدید فقط کلیدهای امضاشده با این کلید مادر جدید را می‌پذیرد.',
        { title: 'ثبت کلید مادر جدید و همگام‌سازی با EXE', confirmText: 'بله، ثبت و همگام‌سازی شود', danger: false }
      );
      if (!confirmed) return;
      try {
        const res = await callApi('/api/set-master-key', 'POST', { raw_secret: raw });
        $('currentMasterHexBox').value = '••••••••••••••••••••••••••••••••';
        await refreshInfo();
        notify(`کلید مادر اختصاصی شما با موفقیت ثبت و همگام شد (شناسه جدید: ${res.fingerprint}).`);
      } catch (e) { notify(e.message, true); }
    };

    $('saveVendorContactBtn').onclick = async () => {
      try {
        await callApi('/api/vendor-contact', 'POST', collectVendorForm());
        await refreshInfo();
        notify('اطلاعات تماس با موفقیت در برنامه ذخیره شد و آمادهٔ ساخت فایل EXE است.');
      } catch (e) { notify(e.message, true); }
    };

    function renderKeyAlert(info) {
      const box = $('keyAlert');
      if (!box) return;
      const msgs = [];
      let danger = false;
      if (info.keyState === 'missing') {
        danger = true;
        msgs.push(info.detail || 'کلید مادر فروشنده پیدا نشد.');
      }
      const status = info.keyStatus || {};
      (status.warnings || []).forEach((w) => msgs.push(w));
      if (!msgs.length) { box.hidden = true; box.innerHTML = ''; return; }
      box.hidden = false;
      box.className = 'key-alert' + (danger ? ' danger' : '');
      let html = '<div>' + msgs.map((m) => `<div>• ${escapeHtml(m)}</div>`).join('') + '</div>';
      if (info.keyState === 'missing') {
        html += '<div style="margin-top:8px"><button type="button" class="sm danger" id="recreateKeyBtn">'
          + 'ساخت کلید مادر جدید (همهٔ لایسنس‌های قبلی باطل می‌شود)</button></div>';
      }
      box.innerHTML = html;
      const btn = $('recreateKeyBtn');
      if (btn) {
        btn.onclick = async () => {
          const ok = await sellerConfirm(
            'با ساخت کلید جدید، همهٔ لایسنس‌هایی که تا الان صادر کرده‌اید دیگر کار نمی‌کنند و مشتریان باید لایسنس تازه بگیرند. '
            + 'اگر فایل پشتیبان کلید دارید، بهتر است همان را برگردانید. ادامه می‌دهید؟',
            { title: 'ساخت کلید مادر جدید', confirmText: 'بله، کلید جدید بساز', danger: true }
          );
          if (!ok) return;
          try {
            await callApi('/api/recreate-master-key', 'POST', {});
            notify('کلید مادر جدید ساخته شد و در برنامه همگام شد.');
            await refreshInfo();
          } catch (e) { notify(e.message, true); }
        };
      }
    }

    async function refreshInfo() {
      const info = await callApi('/api/info');
      SUPPORT_PHONE = info.supportPhone || SUPPORT_PHONE;
      renderKeyAlert(info);
      if (info.keyState === 'missing') {
        $('keyBadge').textContent = 'کلید مادر پیدا نشد';
        $('schemeBadge').textContent = 'کلید مادر در دسترس نیست';
        $('thisPcBadge').textContent = `کد سیستم شما: ${info.thisHardwareId || '—'}`;
        historyItems = [];
        customerItems = [];
        populateSetupTab(info);
        renderQuickSelect();
        renderCustomers();
        renderHistory();
        return;
      }
      $('keyBadge').textContent = `کلید مادر فعال (شناسه: ${info.fingerprint})`;
      $('schemeBadge').textContent = `کلید مادر ${toFaNum(info.masterSecretBytes || 256)} بایتی + Ed25519`;
      $('thisPcBadge').textContent = `کد سیستم شما: ${info.thisHardwareId}`;
      historyItems = info.history || [];
      customerItems = info.customers || [];
      const st = info.stats || {};
      $('kpiTotalCust').textContent = toFaNum(st.totalCustomers || 0);
      $('kpiActiveCust').textContent = toFaNum(st.activeCustomers || 0);
      $('kpiExpiringCust').textContent = toFaNum(st.expiringCustomers || 0);
      $('kpiExpiredCust').textContent = toFaNum(st.expiredCustomers || 0);
      $('tabCustCount').textContent = toFaNum(customerItems.length);
      $('tabHistCount').textContent = toFaNum(historyItems.length);
      populateSetupTab(info);
      renderQuickSelect();
      renderCustomers();
      renderHistory();
    }

    $('searchBox').oninput = renderHistory;
    $('issueResetBtn').onclick = async () => {
      const hwid = ($('resetHwid').value || '').trim().toUpperCase();
      const ttl = Number($('resetTtl').value || 24);
      if (!hwid) { toast('کد سیستم مشتری را وارد کنید', true); return; }
      try {
        const res = await callApi('/api/issue-reset', 'POST', { hardware_id: hwid, customer_id: $('custIdHidden').value || '', ttl_hours: ttl });
        const rec = res.reset || {};
        $('resetResult').style.display = 'block';
        $('resetMeta').textContent = `✓ کد بازنشانی برای ${rec.hardwareId} صادر و ثبت شد — اعتبار ${toFaNum(rec.ttlHours)} ساعت`;
        $('resetToken').value = rec.token || '';
      } catch (err) {
        toast(err.message || 'صدور کد بازنشانی ناموفق بود', true);
      }
    };
    $('copyResetTokenBtn').onclick = async () => {
      const text = $('resetToken').value || '';
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        toast('کد بازنشانی کپی شد');
      } catch { toast('کپی نشد؛ متن را دستی انتخاب کنید', true); }
    };
    $('issueBtn').onclick = async () => {
      try {
        const fn = ($('custFirstName').value || '').trim();
        const ln = ($('custLastName').value || '').trim();
        const ph = ($('custPhone').value || '').trim();
        const hw = ($('custHwid').value || '').trim();
        if (!fn) { notify('لطفاً «نام» مشتری را وارد کنید.', true); $('custFirstName').focus(); return; }
        if (!ln) { notify('لطفاً «نام خانوادگی» مشتری را وارد کنید.', true); $('custLastName').focus(); return; }
        if (!ph) { notify('لطفاً «شماره موبایل» مشتری را وارد کنید.', true); $('custPhone').focus(); return; }
        if (!hw) { notify('لطفاً «کد سیستم مشتری» را وارد کنید.', true); $('custHwid').focus(); return; }

        const modules = collectModulesSpec();
        if (!Object.keys(modules).length) {
          notify('حداقل یکی از چهار بخش باید در کلید فعال باشد.', true);
          return;
        }
        const res = await callApi('/api/issue', 'POST', {
          customer_id: $('custIdHidden').value,
          first_name: fn,
          last_name: ln,
          phone: ph,
          note: $('custNote').value,
          hardware_id: hw,
          modules,
        });
        lastIssued = res.issued;
        $('issuedResult').style.display = 'block';
        $('issuedMeta').textContent = `✓ صادر و در لیست کاربران ذخیره شد: «${lastIssued.holder}» (${lastIssued.phone}) — ${lastIssued.planLabel}`;
        $('issuedToken').value = lastIssued.token;
        await refreshInfo();
        notify('کلید لایسنس صادر شد و مشخصات مشتری در بانک مشتریان ثبت گردید.');
      } catch (e) { notify(e.message, true); }
    };

    $('copyTokenBtn').onclick = async () => {
      if (!lastIssued) return;
      await navigator.clipboard.writeText(lastIssued.token);
      notify('کلید لایسنس در کلیپ‌بورد کپی شد.');
    };
    $('copyReadyMsgBtn').onclick = async () => {
      if (!lastIssued) return;
      await navigator.clipboard.writeText(buildReadyMessage(lastIssued));
      notify('پیام آمادهٔ ارسال برای مشتری کپی شد.');
    };
    $('selfActivateBtn').onclick = async () => {
      try {
        const res = await callApi('/api/self-activate', 'POST', {});
        await refreshInfo();
        notify(`برنامه روی سیستم خودتان با موفقیت فعال شد (${res.status.license.planLabel}).`);
      } catch (e) { notify(e.message, true); }
    };
    $('backupKeyBtn').onclick = async () => {
      try {
        const data = await callApi('/api/backup-key');
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `HY-Warehouse-SellerVault-${data.backup.fingerprint}.seller-key.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
        notify('پشتیبان کامل کلید مادر ۲۵۶ بایتی + لیست مشتریان دانلود شد.');
      } catch (e) { notify(e.message, true); }
    };
    $('restoreKeyInput').onchange = async (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        await callApi('/api/restore-key', 'POST', parsed);
        await refreshInfo();
        notify('کلید مادر و اطلاعات مشتریان با موفقیت بازیابی شد.');
      } catch (e) { notify(e.message, true); }
      ev.target.value = '';
    };

    // --- Tab lifecycle: stop the local python server when the panel tab closes ---
    // The server owns a small presence tracker; these signals keep it in sync
    // with the real browser tab (heartbeat while open, beacon on unload, and a
    // short "probe" that fails silently once the browser process has quit).
    const PANEL_TAB_ID = (() => {
      try {
        const existing = sessionStorage.getItem('hasaya-seller-tab');
        if (existing) return existing;
        const created = 'tab-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem('hasaya-seller-tab', created);
        return created;
      } catch {
        return 'tab-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      }
    })();
    const PANEL_TAB_PARAM = 'tab=' + encodeURIComponent(PANEL_TAB_ID);

    function panelLifebeat(closed) {
      const qs = '?secret=' + encodeURIComponent(SECRET) + '&' + PANEL_TAB_PARAM + (closed ? '&closed=1' : '');
      if (closed) {
        if (!navigator.sendBeacon || !navigator.sendBeacon('/api/session/close' + qs, '')) {
          try { fetch('/api/session/close' + qs, { method: 'POST', keepalive: true }); } catch {}
        }
        return;
      }
      fetch('/api/session/heartbeat' + qs, { method: 'POST', keepalive: true }).catch(() => {});
    }

    function panelBrowserProbe() {
      // A closed browser makes this fail within a second; a live tab keeps it green.
      const img = new Image();
      img.onload = img.onerror = () => { img.onload = img.onerror = null; };
      img.src = '/api/presence?secret=' + encodeURIComponent(SECRET) + '&' + PANEL_TAB_PARAM + '&probe=' + Date.now();
    }

    panelLifebeat(false);
    setInterval(() => panelLifebeat(false), 20000);
    setInterval(panelBrowserProbe, 5000);
    window.addEventListener('pagehide', () => panelLifebeat(true));
    window.addEventListener('beforeunload', () => panelLifebeat(true));
    // A reopened (or restored) tab is alive again and must cancel any pending shutdown.
    window.addEventListener('pageshow', () => panelLifebeat(false));

    refreshInfo().catch((e) => notify(e.message, true));
  </script>
</body>
</html>
"""


class PanelPresence:
    """Track buyer-panel browser tabs so closing them can stop the local server.

    The seller panel is only a local web page; closing its tab used to leave the
    Python server (and its console) alive until Ctrl+C.  This tracker makes the
    page report itself: it sends a heartbeat while open, an explicit close when
    it unloads, and a periodic "browser-probe" request (with a 1-second timeout)
    that keeps failing silently when the browser process is gone.

    Rules, matching the studio SessionManager:
    * any request from the page marks it alive and cancels a pending shutdown;
    * an explicit close ("closed": true) removes the tab for good;
    * a tab that merely went quiet stays as a silent tab for ``stale_after``
      seconds, so a frozen/throttled tab never stops a running panel;
    * once there are no alive tabs and all silent tabs are gone, ``on_empty`` is
      called after a short grace period.
    """

    def __init__(
        self,
        on_empty: Callable[[], None] | None = None,
        *,
        close_grace: float = 2.0,
        stale_after: float = 45.0,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self.on_empty = on_empty
        self.close_grace = close_grace
        self.stale_after = stale_after
        self._clock = clock
        self._alive: dict[str, float] = {}
        self._silent: dict[str, float] = {}
        self._timer: threading.Timer | None = None
        self._lock = threading.RLock()

    @property
    def active_count(self) -> int:
        with self._lock:
            return len(self._alive)

    @property
    def known_count(self) -> int:
        with self._lock:
            return len(self._alive) + len(self._silent)

    def _cancel_locked(self) -> None:
        if self._timer is not None:
            self._timer.cancel()
            self._timer = None

    def _sweep_locked(self, now: float | None = None) -> bool:
        """Move expired tabs to silent, drop silent tabs past their window.

        Returns True while something still keeps the server alive.
        """
        cur = self._clock() if now is None else now
        for cid, deadline in list(self._alive.items()):
            if deadline <= cur:
                self._alive.pop(cid, None)
                self._silent[cid] = cur + self.stale_after
        for cid, deadline in list(self._silent.items()):
            if deadline <= cur:
                self._silent.pop(cid, None)
        return bool(self._alive or self._silent)

    def _next_delay_locked(self) -> float:
        deadlines = list(self._alive.values()) or list(self._silent.values())
        return max(0.05, min(deadlines) - self._clock()) if deadlines else 0.05

    def _ensure_timer_locked(self) -> None:
        """(Re)arm the single housekeeping timer; it is a no-op while one is pending."""
        if self._timer is not None or not (self._alive or self._silent):
            return
        timer = threading.Timer(self._next_delay_locked(), self._expire)
        timer.daemon = True
        self._timer = timer
        timer.start()

    def touch(self, client_id: str) -> int:
        """Mark a panel tab alive (heartbeat, API call or page request)."""
        cid = str(client_id or "").strip()[:120]
        if not cid:
            return self.active_count
        with self._lock:
            self._alive[cid] = self._clock() + self.stale_after
            self._silent.pop(cid, None)
            # A live tab cancels any pending shutdown and re-arms housekeeping.
            self._cancel_locked()
            self._ensure_timer_locked()
            return len(self._alive)

    def close(self, client_id: str) -> tuple[int, bool]:
        """Remove one tab explicitly; returns (alive tabs, whether it was known)."""
        cid = str(client_id or "").strip()[:120]
        with self._lock:
            known = cid in self._alive or cid in self._silent
            if not known:
                return len(self._alive), False
            self._alive.pop(cid, None)
            self._silent.pop(cid, None)
            now = self._clock()
            if not self._sweep_locked(now):
                self._schedule_shutdown_locked()
            else:
                self._ensure_timer_locked()
            return len(self._alive), True

    def _schedule_shutdown_locked(self) -> None:
        self._cancel_locked()
        if not self.on_empty:
            return
        timer = threading.Timer(self.close_grace, self._fire_if_empty)
        timer.daemon = True
        self._timer = timer
        timer.start()

    def _expire(self) -> None:
        with self._lock:
            self._timer = None
            if self._sweep_locked():
                self._ensure_timer_locked()
            else:
                self._schedule_shutdown_locked()

    def _fire_if_empty(self) -> None:
        with self._lock:
            self._timer = None
            if self._sweep_locked() or not self.on_empty:
                return
            callback = self.on_empty
        callback()


def build_seller_panel_handler(
    vault: SellerVault,
    panel_secret: str,
    presence: PanelPresence | None = None,
) -> type[BaseHTTPRequestHandler]:
    """Create the HTTP handler class for the Seller Panel (reusable in unit tests)."""
    allowed_static: dict[str, tuple[Path, str]] = {
        "/assets/Vazirmatn.woff2": (_STATIC_ASSETS_DIR / "fonts" / "Vazirmatn-Regular.ttf", "font/ttf"),
        "/assets/icon128.png": (_STATIC_ASSETS_DIR / "logo.png", "image/png"),
    }

    max_post_bytes = 16 * 1024 * 1024
    loopback_hosts = {"127.0.0.1", "localhost", "[::1]", "::1"}

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def _presence_client_id(self, parsed) -> str:
            """Return the tab id sent by the page (query for beacons, header for fetches)."""
            given = (parse_qs(parsed.query).get("tab") or [""])[0]
            if not given:
                given = self.headers.get("X-Panel-Tab", "")
            return str(given or "").strip()[:120]

        def _send_security_headers(self) -> None:
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")

        def _is_loopback_request(self) -> bool:
            raw_host = (self.headers.get("Host") or "").strip().lower()
            if raw_host:
                host_only = raw_host.split("]")[0] + "]" if raw_host.startswith("[") else raw_host.split(":")[0]
                if host_only not in loopback_hosts:
                    return False
            origin = (self.headers.get("Origin") or "").strip()
            if origin:
                origin_host = (urlsplit(origin).hostname or "").lower()
                if origin_host not in loopback_hosts:
                    return False
            return True

        def _send_json(self, payload: Any, status: int = 200) -> None:
            raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Cache-Control", "no-store")
            self._send_security_headers()
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _authorized(self) -> bool:
            given = self.headers.get("X-Seller-Secret", "")
            if given and hmac.compare_digest(given, panel_secret):
                return True
            parsed = urlsplit(self.path)
            # Page-lifecycle signals (heartbeat / tab closed / browser gone) use
            # navigator.sendBeacon or a plain <img> probe, neither of which can
            # set custom headers; for those three routes only, the per-run secret
            # may travel in the query string.  Data APIs still need the header.
            if parsed.path not in ("/api/presence", "/api/session/heartbeat", "/api/session/close"):
                return False
            given_q = (parse_qs(parsed.query).get("secret") or [""])[0]
            return bool(given_q) and hmac.compare_digest(given_q, panel_secret)

        def do_GET(self) -> None:  # noqa: N802
            if not self._is_loopback_request():
                self._send_json({"detail": "دسترسی فقط از آدرس محلی مجاز است."}, HTTPStatus.FORBIDDEN)
                return
            parsed = urlsplit(self.path)
            if parsed.path in allowed_static:
                asset_path, mime_type = allowed_static[parsed.path]
                if not asset_path.is_file():
                    self._send_json({"detail": "فایل ثابت یافت نشد."}, HTTPStatus.NOT_FOUND)
                    return
                asset_bytes = asset_path.read_bytes()
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", mime_type)
                self.send_header("Cache-Control", "public, max-age=86400")
                self._send_security_headers()
                self.send_header("Content-Length", str(len(asset_bytes)))
                self.end_headers()
                self.wfile.write(asset_bytes)
                return

            if parsed.path == "/":
                qs = parse_qs(parsed.query)
                given_q = (qs.get("secret") or [""])[0]
                if not given_q or not hmac.compare_digest(given_q, panel_secret):
                    self._send_json({"detail": "دسترسی غیرمجاز به پنل فروشنده."}, HTTPStatus.FORBIDDEN)
                    return
                # v4.46: render the version badge from APP_VERSION instead of a
                # hardcoded Persian string that silently went stale (e.g. it
                # still said ۴.۳۰/۴.۴۳ long after the studio moved on).
                if presence is not None:
                    presence.touch((qs.get("tab") or [""])[0])
                body = _PANEL_HTML.replace("__APP_VERSION_FA__", APP_VERSION.translate(_FA_DIGITS)).encode("utf-8")
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self._send_security_headers()
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
                return

            if not self._authorized():
                self._send_json({"detail": "توکن امنیتی پنل فروشنده نامعتبر است."}, HTTPStatus.FORBIDDEN)
                return

            if parsed.path in ("/api/presence", "/api/session/heartbeat", "/api/session/close"):
                if presence is None:
                    self._send_json({"ok": True, "active": 0})
                    return
                cid = self._presence_client_id(parsed)
                if parsed.path == "/api/session/close" or (parse_qs(parsed.query).get("closed") or [""])[0] == "1":
                    active, accepted = presence.close(cid)
                    self._send_json({"ok": True, "active": active, "accepted": accepted})
                    return
                active = presence.touch(cid)
                self._send_json({"ok": True, "active": active})
                return

            if parsed.path == "/api/info":
                try:
                    rec = vault.ensure_master_key(sync_source=True, allow_create=True)
                except SellerKeyLostError as exc:
                    # The seller's private key is gone: never silently create a new one,
                    # because that would invalidate every license already issued.
                    status = vault.key_status()
                    self._send_json(
                        {
                            "keyState": "missing",
                            "detail": str(exc),
                            "keyStatus": status,
                            "fingerprint": "",
                            "keyScheme": "Ed25519+MasterRoot256B",
                            "masterSecretBytes": MASTER_SECRET_BYTES,
                            "publicKeyHex": "",
                            "sellerDir": str(vault.seller_dir),
                            "thisHardwareId": compute_hardware_id(),
                            "supportPhone": "",
                            "vendorContact": {},
                            "stats": {"totalCustomers": 0, "activeCustomers": 0, "expiringCustomers": 0, "expiredCustomers": 0},
                            "customers": [],
                            "history": [],
                        }
                    )
                    return
                vc = vault.get_vendor_contact()
                customers = vault.list_customers()
                stats = {
                    "totalCustomers": len(customers),
                    "activeCustomers": sum(1 for c in customers if c.get("overallStatus") in {"active", "expiring"}),
                    "expiringCustomers": sum(1 for c in customers if c.get("overallStatus") == "expiring"),
                    "expiredCustomers": sum(1 for c in customers if c.get("overallStatus") == "expired"),
                }
                self._send_json(
                    {
                        "fingerprint": rec["fingerprint"],
                        "keyScheme": rec.get("key_scheme", "Ed25519+MasterRoot256B"),
                        "masterSecretBytes": rec.get("master_secret_bytes", MASTER_SECRET_BYTES),
                        "publicKeyHex": rec["public_key_hex"],
                        "sellerDir": str(vault.seller_dir),
                        "thisHardwareId": compute_hardware_id(),
                        "supportPhone": vc["supportPhone"],
                        "vendorContact": vc,
                        "stats": stats,
                        "customers": customers,
                        "history": vault.list_history()[:300],
                        "keyState": "ok",
                        "keyStatus": vault.key_status(),
                    }
                )
                return

            if parsed.path == "/api/master-secret":
                try:
                    rec = vault.ensure_master_key(sync_source=False, allow_create=False)
                except SellerKeyLostError as exc:
                    self._send_json({"detail": str(exc)}, HTTPStatus.CONFLICT)
                    return
                self._send_json(
                    {
                        "fingerprint": rec["fingerprint"],
                        "masterSecret256bHex": rec["master_secret_256b_hex"],
                        "publicKeyHex": rec["public_key_hex"],
                    }
                )
                return

            if parsed.path == "/api/random-master-key":
                self._send_json({"candidateHex": vault.generate_random_master_key_hex()})
                return

            if parsed.path == "/api/customers.csv":
                csv_bytes = vault.export_customers_csv()
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "text/csv; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self._send_security_headers()
                self.send_header("Content-Disposition", 'attachment; filename="customers.csv"')
                self.send_header("Content-Length", str(len(csv_bytes)))
                self.end_headers()
                self.wfile.write(csv_bytes)
                return

            if parsed.path == "/api/backup-key":
                rec = vault.ensure_master_key(sync_source=False)
                self._send_json(
                    {
                        "backup": rec,
                        "customers": vault._load_raw_customers(),
                        "history": vault.list_history(),
                    }
                )
                return

            self._send_json({"detail": "مسیر پیدا نشد."}, HTTPStatus.NOT_FOUND)

        def do_POST(self) -> None:  # noqa: N802
            if not self._is_loopback_request():
                self._send_json({"detail": "دسترسی فقط از آدرس محلی مجاز است."}, HTTPStatus.FORBIDDEN)
                return
            if not self._authorized():
                self._send_json({"detail": "توکن امنیتی پنل فروشنده نامعتبر است."}, HTTPStatus.FORBIDDEN)
                return
            try:
                length = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                self._send_json({"detail": "هدر Content-Length نامعتبر است."}, HTTPStatus.BAD_REQUEST)
                return
            if length < 0 or length > max_post_bytes:
                self._send_json({"detail": "حجم درخواست بیش از حد مجاز است."}, HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
                return
            raw_body = self.rfile.read(length) if length > 0 else b"{}"
            try:
                data = json.loads(raw_body.decode("utf-8"))
                if not isinstance(data, dict):
                    data = {}
            except Exception:
                self._send_json({"detail": "فرمت JSON نامعتبر است."}, HTTPStatus.BAD_REQUEST)
                return
            parsed = urlsplit(self.path)
            if parsed.path in ("/api/presence", "/api/session/heartbeat", "/api/session/close"):
                if presence is None:
                    self._send_json({"ok": True, "active": 0})
                    return
                cid = self._presence_client_id(parsed)
                if parsed.path == "/api/session/close" or (parse_qs(parsed.query).get("closed") or [""])[0] == "1":
                    active, accepted = presence.close(cid)
                    self._send_json({"ok": True, "active": active, "accepted": accepted})
                    return
                active = presence.touch(cid)
                self._send_json({"ok": True, "active": active})
                return
            try:
                if parsed.path == "/api/issue":
                    raw_mods = data.get("modules")
                    issued = vault.issue(
                        hardware_id=str(data.get("hardware_id") or ""),
                        holder=str(data.get("holder") or ""),
                        first_name=str(data.get("first_name") or ""),
                        last_name=str(data.get("last_name") or ""),
                        phone=str(data.get("phone") or ""),
                        note=str(data.get("note") or ""),
                        customer_id=str(data.get("customer_id") or ""),
                        require_contact=True,
                        plan=str(data.get("plan") or "lifetime"),
                        days=int(data["days"]) if data.get("days") is not None else None,
                        modules=raw_mods if isinstance(raw_mods, dict) else None,
                    )
                    self._send_json({"issued": issued})
                    return

                if parsed.path == "/api/issue-reset":
                    reset = vault.issue_password_reset(
                        hardware_id=str(data.get("hardware_id") or ""),
                        customer_id=str(data.get("customer_id") or ""),
                        ttl_hours=int(data.get("ttl_hours") or 24),
                    )
                    self._send_json({"reset": reset})
                    return

                if parsed.path == "/api/customer/save":
                    saved = vault.upsert_customer(
                        first_name=str(data.get("first_name") or ""),
                        last_name=str(data.get("last_name") or ""),
                        phone=str(data.get("phone") or ""),
                        hardware_id=str(data.get("hardware_id") or ""),
                        note=str(data.get("note") or ""),
                        customer_id=str(data.get("customer_id") or ""),
                        allow_clear_note=True,
                    )
                    self._send_json({"customer": saved})
                    return

                if parsed.path == "/api/customer/delete":
                    deleted = vault.delete_customer(str(data.get("customer_id") or ""))
                    self._send_json({"deleted": deleted})
                    return

                if parsed.path == "/api/self-activate":
                    res = vault.self_activate_this_pc()
                    self._send_json(res)
                    return

                if parsed.path == "/api/restore-key":
                    rec = vault.import_master_key(data, sync_source=True)
                    self._send_json({"fingerprint": rec["fingerprint"], "publicKeyHex": rec["public_key_hex"]})
                    return

                if parsed.path == "/api/recreate-master-key":
                    # Explicit, seller-confirmed replacement of a lost master key.
                    # Every license issued with the old key stops verifying afterwards.
                    rec = vault.ensure_master_key(sync_source=True, allow_create=True, force_new_key=True)
                    self._send_json({"fingerprint": rec["fingerprint"], "publicKeyHex": rec["public_key_hex"]})
                    return

                if parsed.path == "/api/set-master-key":
                    rec = vault.set_custom_master_key(str(data.get("raw_secret") or ""), sync_source=True)
                    self._send_json(
                        {
                            "fingerprint": rec["fingerprint"],
                            "publicKeyHex": rec["public_key_hex"],
                            "inputMode": rec["input_mode"],
                        }
                    )
                    return

                if parsed.path == "/api/vendor-contact":
                    saved_vc = vault.save_vendor_contact(data, sync_source=True)
                    self._send_json({"vendorContact": saved_vc})
                    return

                self._send_json({"detail": "مسیر پیدا نشد."}, HTTPStatus.NOT_FOUND)
            except (LicenseError, ValueError, RuntimeError) as exc:
                self._send_json({"detail": str(exc)}, HTTPStatus.BAD_REQUEST)

    return Handler
