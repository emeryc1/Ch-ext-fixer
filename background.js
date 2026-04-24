// ACTUAL WORKING FIX for Chrome >= 118
// Uses chrome.proxy.settings to temporarily disable proxy before extension popup loads

// Keepalive mechanism to prevent service worker from dying
// Chrome terminally kills SW after 30s of inactivity, causing "failed to transfer data" errors
let lastActivity = Date.now();
const SW_KEEPALIVE_INTERVAL = 25000; // Ping every 25s to keep SW alive

// Periodic keepalive to prevent service worker termination
setInterval(() => {
  lastActivity = Date.now();
  // Minimal work to prevent SW from being terminated
  chrome.proxy.settings.get({}, () => {});
}, SW_KEEPALIVE_INTERVAL);

// Handle popup connections - re-establish if needed
chrome.runtime.onConnect.addListener((port) => {
  if (port.name === 'popup') {
    // Validate extension is still functional
    try {
      chrome.runtime.getManifest({}, () => {
        console.log('✅ Extension Popup Fix: Popup connected, SW alive');
      });
    } catch (e) {
      console.error('SW may be dead, attempt reconnection');
    }
  }
});

// Handle connection errors and attempt reconnection
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PING') {
    sendResponse({ pong: true, timestamp: Date.now() });
    return true;
  }
});

// This listener fires just before any navigation to a chrome-extension:// page
// (i.e., when an extension popup is about to open)
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  // Only handle top-level frame loads (the actual popup content frame)
  if (details.frameType !== 'outermost_frame') return;
  
  // Only handle extension popup URLs
  if (!details.url.startsWith('chrome-extension://')) return;
  
  // Skip our own extension to avoid potential recursion
  if (details.url.includes(chrome.runtime.id)) return;

  try {
    // Save current proxy settings
    const original = await chrome.proxy.settings.get({});
    
    // Temporarily disable proxy (direct connection)
    await chrome.proxy.settings.set({
      value: { mode: 'direct' },
      scope: 'regular'
    });
    
    // Wait 1.9 seconds as documented, then restore original proxy settings
    setTimeout(async () => {
      await chrome.proxy.settings.set({
        value: original.value,
        scope: 'regular'
      });
    }, 1900);
    
    console.log('✅ Extension Popup Fix: Disabled proxy for popup load');
  } catch (err) {
    console.error('Proxy fix error:', err);
  }

}, { urls: ['chrome-extension://*/*'] });

console.log('✅ Extension Popup Fix active (v2.1 - with SW keepalive)');
