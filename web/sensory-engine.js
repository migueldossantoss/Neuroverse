/* Neuroverse 5.0: sensory preferences, independent of authentication. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NeuroverseSensory = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const KEY = "neuroverse.sensory.v1";
  const DEFAULTS = Object.freeze({
    profile: "default",
    reduceMotion: false,
    reduceTransparency: false,
    autoplayMedia: false,
    notificationSounds: false,
    fontScale: 1,
    lineHeight: 1.6,
    informationDensity: "comfortable"
  });
  const PROFILES = Object.freeze({
    default: {},
    "low-stimulation": { reduceMotion: true, reduceTransparency: true, autoplayMedia: false, notificationSounds: false, informationDensity: "comfortable" },
    "high-contrast": { reduceTransparency: true },
    "comfortable-reading": { fontScale: 1.2, lineHeight: 1.8 },
    custom: {}
  });
  function normalize(input) {
    const value = input && typeof input === "object" && !Array.isArray(input) ? input : {};
    const profile = Object.hasOwn(PROFILES, value.profile) ? value.profile : DEFAULTS.profile;
    const result = { ...DEFAULTS, ...PROFILES[profile], profile };
    for (const key of ["reduceMotion", "reduceTransparency", "autoplayMedia", "notificationSounds"]) {
      if (typeof value[key] === "boolean") result[key] = value[key];
    }
    if (typeof value.fontScale === "number" && Number.isFinite(value.fontScale))
      result.fontScale = Math.max(0.85, Math.min(1.6, value.fontScale));
    if (typeof value.lineHeight === "number" && Number.isFinite(value.lineHeight))
      result.lineHeight = Math.max(1.3, Math.min(2.2, value.lineHeight));
    if (["compact", "comfortable"].includes(value.informationDensity))
      result.informationDensity = value.informationDensity;
    return result;
  }
  function load(storage) {
    try { return normalize(JSON.parse(storage.getItem(KEY))); }
    catch { return normalize(); }
  }
  function save(storage, preferences) {
    const normalized = normalize(preferences);
    storage.setItem(KEY, JSON.stringify(normalized));
    return normalized;
  }
  function apply(documentRoot, preferences, prefersReducedMotion) {
    const p = normalize(preferences);
    const el = documentRoot.documentElement || documentRoot;
    el.dataset.nvSensoryProfile = p.profile;
    el.dataset.nvReduceMotion = String(p.reduceMotion || Boolean(prefersReducedMotion));
    el.dataset.nvReduceTransparency = String(p.reduceTransparency);
    el.dataset.nvDensity = p.informationDensity;
    el.style.setProperty("--nv-sensory-font-scale", String(p.fontScale));
    el.style.setProperty("--nv-sensory-line-height", String(p.lineHeight));
    return p;
  }
  return { KEY, DEFAULTS, PROFILES, normalize, load, save, apply };
});
