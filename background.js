// Chrome adds content scripts only to pages loaded after installation, so
// YouTube tabs that are already open would need a reload. Add them by hand.
// Only on install: after an update open tabs still run the previous copy.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason !== "install") return;

  const [{ matches, css, js }] = chrome.runtime.getManifest().content_scripts;
  // Discarded (sleeping) tabs reload by themselves when opened.
  const tabs = await chrome.tabs.query({ url: matches, discarded: false });

  // All tabs at once, never one after another: a call for a frozen background
  // tab does not finish until that tab wakes up and would block the rest.
  for (const { id } of tabs) addToTab(id, css, js);
});

function addToTab(tabId, css, js) {
  const target = { tabId };
  // The tab may have been closed or show an error page; just skip it.
  const skip = (error) => console.warn("Could not add GIF Hider to an open tab:", error);
  // Both are sent right away, so a frozen tab gets them when it wakes up.
  chrome.scripting.insertCSS({ target, files: css }).catch(skip);
  chrome.scripting.executeScript({ target, files: js }).catch(skip);
}
