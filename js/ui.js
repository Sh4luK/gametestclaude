/* ============================================================
   Rise a Pro — UI helpers (format, toast, modal, dom)
   ============================================================ */
const UI = {
  el(id) { return document.getElementById(id); },

  money(v) {
    const abs = Math.abs(v);
    let s;
    if (abs >= 1e6) s = (v / 1e6).toFixed(1).replace(".0", "") + "M";
    else if (abs >= 1e3) s = (v / 1e3).toFixed(1).replace(".0", "") + "k";
    else s = String(Math.round(v));
    return "$ " + s;
  },

  moneyFull(v) {
    return "$ " + Math.round(v).toLocaleString("pt-BR");
  },

  crestFor(code) {
    // deterministic emoji per club code
    let h = 0;
    for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
    return DATA.crestEmoji[h % DATA.crestEmoji.length];
  },

  attrTier(v) {
    if (v >= 85) return "b-elite";
    if (v >= 70) return "b-high";
    if (v >= 55) return "b-mid";
    return "b-low";
  },

  toast(msg, type = "") {
    const t = UI.el("toast");
    t.textContent = msg;
    t.className = "toast show " + type;
    clearTimeout(UI._toastTimer);
    UI._toastTimer = setTimeout(() => { t.className = "toast " + type; }, 2200);
  },

  modal({ title, body, actions }) {
    const card = UI.el("modalCard");
    let html = "";
    if (title) html += `<div class="modal-title">${title}</div>`;
    if (body) html += `<div class="modal-body">${body}</div>`;
    html += `<div class="modal-actions">`;
    (actions || []).forEach((a, i) => {
      html += `<button class="btn ${a.cls || "btn-ghost"} btn-block" data-mi="${i}">${a.label}</button>`;
    });
    html += `</div>`;
    card.innerHTML = html;
    UI.el("modal").hidden = false;
    card.querySelectorAll("[data-mi]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = actions[+btn.dataset.mi];
        if (!a.keepOpen) UI.closeModal();
        if (a.onClick) a.onClick();
      });
    });
  },

  closeModal() { UI.el("modal").hidden = true; },

  confirm(title, body, onYes, yesLabel = "Confirmar") {
    UI.modal({
      title, body,
      actions: [
        { label: yesLabel, cls: "btn-teal", onClick: onYes },
        { label: "Cancelar", cls: "btn-ghost" },
      ],
    });
  },

  // Animate a number count-up in an element
  flash(el, cls = "fade-in") {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  },
};
