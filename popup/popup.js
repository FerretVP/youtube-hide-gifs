// Keep in sync with MODES in content.js.
const MODES = ["off", "reveal", "hide-comment"];
const DEFAULT_MODE = "reveal";

// Names of the mode descriptions in _locales.
const DESCRIPTIONS = {
  off: "descriptionOff",
  reveal: "descriptionReveal",
  "hide-comment": "descriptionHideComment",
};

const t = chrome.i18n.getMessage;
const radios = document.querySelectorAll('input[name="mode"]');
const description = document.getElementById("description");

let mode = DEFAULT_MODE;

// Chrome picks the language itself (see _locales); English is the fallback.
document.documentElement.lang = t("langCode");
document.querySelector(".segmented").setAttribute("aria-label", t("groupLabel"));
document.querySelectorAll("[data-i18n]").forEach((el) => {
  el.textContent = t(el.dataset.i18n);
});
document.getElementById("version").textContent = `v${chrome.runtime.getManifest().version}`;

function render() {
  description.textContent = t(DESCRIPTIONS[mode]);
  radios.forEach((radio) => {
    radio.checked = radio.value === mode;
  });
}

// Older versions stored a boolean "enabled" instead of a mode, or the
// removed "hide" mode; both fall back to the default.
chrome.storage.sync.get({ mode: null, enabled: null }, (stored) => {
  mode = MODES.includes(stored.mode) ? stored.mode : stored.enabled === false ? "off" : DEFAULT_MODE;
  render();
});

radios.forEach((radio) => {
  radio.addEventListener("change", () => {
    mode = radio.value;
    render();
    chrome.storage.sync.set({ mode });
  });
});
