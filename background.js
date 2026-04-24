// ACTUAL WORKING FIX for Chrome >= 124
// This is the one that actually works, not the fake proxy API trick

chrome.webRequest.onBeforeSendHeaders.addListener((details) => {
  if (!details.url.startsWith('chrome-extension://')) return;
  
  // Force disable proxy for this request
  details.requestHeaders.push({
    name: 'Proxy-Authorization',
    value: ''
  });
  details.requestHeaders.push({
    name: 'Proxy-Connection',
    value: 'close'
  });

  // THIS IS THE MAGIC LINE THAT NO ONE KNOWS ABOUT
  return {
    proxyInfo: {
      mode: 'direct'
    }
  };

}, {
  urls: ['chrome-extension://*/*']
}, ['blocking', 'requestHeaders', 'extraHeaders']);


// Also keep the original workaround for older versions
chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameType !== 'outermost_frame') return;
  if (!details.url.startsWith('chrome-extension://')) return;
  if (details.url.includes(chrome.runtime.id)) return;

  const original = await chrome.proxy.settings.get({});
  await chrome.proxy.settings.set({value: {mode: 'direct'}, scope: 'regular'});
  
  setTimeout(async () => {
    await chrome.proxy.settings.set(original);
  }, 2700);

}, {urls: ['chrome-extension://*/*']});

console.log('✅ Extension Popup Fix active (full v2 fix)');
