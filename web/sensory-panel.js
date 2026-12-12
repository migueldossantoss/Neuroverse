/* Neuroverse 5.0 sensory panel — progressive enhancement. */
(function () {
  "use strict";
  const api = window.NeuroverseSensory;
  if (!api) return;
  const storage = (() => { try { return window.localStorage; } catch { return null; } })();
  let preferences = storage ? api.load(storage) : api.normalize();
  const motion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function apply() { api.apply(document, preferences, motion && motion.matches); }
  apply();
  if (motion) {
    if (motion.addEventListener) motion.addEventListener("change", apply);
    else if (motion.addListener) motion.addListener(apply);
  }
  function update(patch) {
    preferences = api.normalize({ ...preferences, ...patch });
    if (storage) { try { api.save(storage, preferences); } catch {} }
    apply();
  }
  function mount() {
    if (!document.body || document.getElementById("nv-sensory-open")) return;
    const trigger = document.createElement("button");
    trigger.id = "nv-sensory-open";
    trigger.type = "button";
    trigger.textContent = "Acessibilidade";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", "nv-sensory-dialog");
    trigger.className = "nv-sensory-trigger";
    const dialog = document.createElement("dialog");
    dialog.id = "nv-sensory-dialog";
    dialog.className = "nv-sensory-dialog";
    dialog.setAttribute("aria-labelledby", "nv-sensory-title");
    dialog.innerHTML = `
      <form method="dialog" class="nv-sensory-panel">
        <div class="nv-sensory-heading"><h2 id="nv-sensory-title">Acessibilidade sensorial</h2><button type="submit" aria-label="Fechar configurações">Fechar</button></div>
        <p>Personalize sua experiência. As configurações ficam neste dispositivo.</p>
        <label for="nv-sensory-profile">Perfil visual</label>
        <select id="nv-sensory-profile">
          <option value="default">Padrão</option>
          <option value="low-stimulation">Baixo estímulo</option>
          <option value="high-contrast">Alto contraste</option>
          <option value="comfortable-reading">Leitura confortável</option>
          <option value="custom">Personalizado</option>
        </select>
        <label class="nv-sensory-check"><input id="nv-sensory-motion" type="checkbox"> Reduzir animações</label>
        <label class="nv-sensory-check"><input id="nv-sensory-transparency" type="checkbox"> Reduzir transparências</label>
        <label for="nv-sensory-font">Tamanho do texto <output id="nv-sensory-font-value"></output></label>
        <input id="nv-sensory-font" type="range" min="0.85" max="1.6" step="0.05">
        <label for="nv-sensory-line">Espaçamento entre linhas <output id="nv-sensory-line-value"></output></label>
        <input id="nv-sensory-line" type="range" min="1.3" max="2.2" step="0.1">
        <label for="nv-sensory-density">Densidade visual</label>
        <select id="nv-sensory-density"><option value="comfortable">Confortável</option><option value="compact">Compacta</option></select>
        <p id="nv-sensory-status" role="status" aria-live="polite"></p>
      </form>`;
    document.body.append(trigger, dialog);
    const field = id => dialog.querySelector("#nv-sensory-" + id);
    function sync() {
      field("profile").value = preferences.profile;
      field("motion").checked = preferences.reduceMotion;
      field("transparency").checked = preferences.reduceTransparency;
      field("font").value = preferences.fontScale;
      field("line").value = preferences.lineHeight;
      field("density").value = preferences.informationDensity;
      field("font-value").textContent = Math.round(preferences.fontScale * 100) + "%";
      field("line-value").textContent = preferences.lineHeight.toFixed(1);
    }
    function change(patch) { update(patch); sync(); field("status").textContent = "Preferências atualizadas."; }
    field("profile").addEventListener("change", e => {
      preferences = api.normalize({ profile: e.target.value });
      change({});
    });
    field("motion").addEventListener("change", e => change({ profile: "custom", reduceMotion: e.target.checked }));
    field("transparency").addEventListener("change", e => change({ profile: "custom", reduceTransparency: e.target.checked }));
    field("font").addEventListener("input", e => change({ profile: "custom", fontScale: Number(e.target.value) }));
    field("line").addEventListener("input", e => change({ profile: "custom", lineHeight: Number(e.target.value) }));
    field("density").addEventListener("change", e => change({ profile: "custom", informationDensity: e.target.value }));
    trigger.addEventListener("click", () => { sync(); dialog.showModal(); });
    dialog.addEventListener("close", () => trigger.focus());
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, { once: true });
  else mount();
})();
