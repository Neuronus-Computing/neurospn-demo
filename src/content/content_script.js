/**
 * content_script.js — NeuroSPN content script.
 *
 * Runs at document_start in every frame on every page.
 * Responsible for injecting the device fingerprint profile and overrides
 * into the page's JavaScript context before any page scripts execute.
 *
 * IMPORTANT: Content scripts run in an isolated world — they cannot use
 * ES module imports and cannot share variables with page scripts.
 * Overrides are injected via <script> tags so they execute in the page context.
 */

export default function init() {
  chrome.storage.local.get(['deviceProfile', 'connectionStatus'], (result) => {
    // Only inject when actively connected and a profile has been configured.
    if (result.connectionStatus !== 'connected' || !result.deviceProfile) return;

    const profile = result.deviceProfile;

    // Step 1: expose the profile as a global variable in the page context.
    // The fingerprint_overrides.js IIFE reads window.___NEUROVPN_PROFILE___.
    const profileScript = document.createElement('script');
    profileScript.textContent = `window.___NEUROVPN_PROFILE___ = ${JSON.stringify(profile)};`;
    (document.head || document.documentElement).appendChild(profileScript);
    profileScript.remove();

    // Step 2: fetch fingerprint_overrides.js via chrome.runtime.getURL and inject
    // it as a <script> tag so it executes in the page context.
    fetch(chrome.runtime.getURL('content/fingerprint_overrides.js'))
      .then((r) => r.text())
      .then((code) => {
        const overridesScript = document.createElement('script');
        overridesScript.textContent = code;
        (document.head || document.documentElement).appendChild(overridesScript);
        overridesScript.remove();
      })
      .catch((err) => {
        console.debug('NeuroSPN: could not load fingerprint overrides', err);
      });
  });
}
