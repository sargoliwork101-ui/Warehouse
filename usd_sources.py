"""Extract rate quotes from supported public sources, independently of inventory."""
import re


def parse_tgju(html):
    """Return a positive dollar rate in toman, or None if no usable rate exists."""
    from bs4 import BeautifulSoup

    match = re.search(r'price_dollar_rl.*?(\d{1,3}(?:,\d{3})+)', html, re.DOTALL | re.IGNORECASE)
    if match:
        raw = match.group(1)
    else:
        element = BeautifulSoup(html, 'html.parser').find('span', {'data-col': 'info.last_trade.prc'})
        if not element:
            return None
        raw = element.get_text(strip=True)
    try:
        value = float(raw.replace(',', '')) / 10
    except ValueError:
        return None
    return value if 0 < value <= 1_000_000_000 else None
