/**
 * default_profile.js — Default device fingerprint profile for NeuroSPN.
 *
 * Represents a common Dell laptop running Windows 11 + Chrome 124.
 * Used as the fallback when no custom profile has been configured by the user.
 * All fingerprint override fields read by fingerprint_overrides.js are present.
 */

/**
 * A realistic fingerprint profile for a Dell laptop on Windows 11 + Chrome 124.
 * @type {object}
 */
export const DEFAULT_DEVICE_PROFILE = {
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  platform: 'Win32',
  hardwareConcurrency: 4,
  deviceMemory: 8,
  screenWidth: 1920,
  screenHeight: 1080,
  availWidth: 1920,
  availHeight: 1040,
  colorDepth: 24,
  pixelDepth: 24,
  devicePixelRatio: 1,
  language: 'en-US',
  languages: ['en-US', 'en'],
  timezone: 'America/Chicago',
  vendor: 'Google Inc.',
  vendorSub: '',
  appVersion:
    '5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
};

/**
 * Creates a new profile by merging caller-supplied overrides on top of the
 * default profile. Non-specified fields retain their default values.
 *
 * @param {object} [spec] - partial profile fields to override
 * @returns {object} complete device profile
 */
export function createProfileFromSpec(spec = {}) {
  return { ...DEFAULT_DEVICE_PROFILE, ...spec };
}
