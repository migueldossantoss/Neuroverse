const test = require("node:test");
const assert = require("node:assert/strict");
const sensory = require("./sensory-engine.js");

test("default preferences disable autoplay and notification sounds", () => {
  const p = sensory.normalize();
  assert.equal(p.autoplayMedia, false);
  assert.equal(p.notificationSounds, false);
});
test("low stimulation disables motion and transparency", () => {
  const p = sensory.normalize({ profile: "low-stimulation" });
  assert.equal(p.reduceMotion, true);
  assert.equal(p.reduceTransparency, true);
});
test("invalid profiles and numeric values are constrained", () => {
  const p = sensory.normalize({ profile: "invalid", fontScale: 100, lineHeight: -1 });
  assert.equal(p.profile, "default");
  assert.equal(p.fontScale, 1.6);
  assert.equal(p.lineHeight, 1.3);
});
test("storage failures do not block initial render", () => {
  const p = sensory.load({ getItem() { throw Error("blocked"); } });
  assert.equal(p.profile, "default");
});
test("apply respects system reduced-motion preference", () => {
  const data = {};
  const root = { dataset: {}, style: { setProperty(k,v) { data[k] = v; } } };
  sensory.apply(root, { profile: "default" }, true);
  assert.equal(root.dataset.nvReduceMotion, "true");
  assert.equal(data["--nv-sensory-font-scale"], "1");
});
