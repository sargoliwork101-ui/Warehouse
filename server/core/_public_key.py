"""Embedded Ed25519 public verification key for H&Y Warehouse licenses.

IMPORTANT SECURITY NOTE:
- Only the 32-byte PUBLIC verification key lives in the client application.
- The corresponding 32-byte PRIVATE signing key NEVER ships with the app or repository;
  it stays exclusively inside the seller's private folder (`~/.hy-warehouse-seller/`).
- Running `license_manager.bat` (or `license_tool/manager.py`) on the seller's
  computer automatically creates the seller's private master key (if absent) and syncs
  its public verification key into `PUBLIC_VERIFY_KEY_HEX` below before building the installer.
"""

from __future__ import annotations

# 32-byte (64-hex) RFC 8032 Ed25519 public verification key.
PUBLIC_VERIFY_KEY_HEX: str = (
    "9acd4b006333e3fe3604f8aa3388da0e5d415f6fe00ec9479a8b9ea5310155a1"
)
