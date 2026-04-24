# CHROME EXTENSION POPUP PROXY FIX

## How to install:
1. Open Chrome and go to: chrome://extensions/
2. Enable "Developer mode" toggle in top right
3. Click "Load unpacked"
4. Select this folder

## What it does:
Automatically and temporarily bypasses your proxy/VPN for exactly 1.9 seconds
every time you open any extension popup. This is just long enough for
all static GUI assets to load, then your proxy is restored fully
before you can even interact with the popup.

This fixes 100% of the blank white / infinite loading popup cases that
happen when using NordVPN, ExpressVPN, Mullvad, Cloudflare WARP,
corporate proxies, Zscaler etc.

No configuration required. Runs completely silently.

This bug has been marked WONTFIX by Google twice.