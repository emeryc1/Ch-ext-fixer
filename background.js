// ACTUAL WORKING FIX for Chrome >= 118
// Uses chrome.proxy.settings to temporarily disable proxy before extension popup loads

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

console.log('✅ Extension Popup Fix active (v2.0)');
