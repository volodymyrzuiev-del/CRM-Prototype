/* Shared load forms: New/Update load, Dispatch load (2 steps), Dispatch # window, dispatch sub-modals. Used by Load Board and Loads. */
(function () {
    var STACK = ["lb-dd-add", "lb-dd-update", "lb-dd-wh", "lb-dd-exp", "lb-avail", "lb-party-new", "ld-check", "lb-claim", "lb-history", "lb-driver", "lb-warehouse", "lb-location", "lb-broker", "lb-load-update"];
    function toast(kind, name) { if (window.empToast) window.empToast(kind, name ? { name: name } : undefined); }
    function setStep(n) {
        var dl = document.getElementById("lb-dl");
        if (!dl) return;
        dl.querySelectorAll("[data-lb-step]").forEach(function (p) { p.hidden = p.getAttribute("data-lb-step") !== String(n); });
        dl.querySelectorAll("[data-lb-step-chip]").forEach(function (c) { var on = c.getAttribute("data-lb-step-chip") === String(n); c.classList.toggle("is-active", on); c.classList.toggle("emp-chip--outline", !on); });
        dl.querySelector('[data-lb-step-go="1"]').hidden = n !== 2;
        dl.querySelector('[data-lb-step-go="2"]').hidden = n !== 1;
        dl.querySelector("[data-lb-step-submit]").hidden = n !== 2;
        var slot = dl.querySelector(".emp-mw__slot"); if (slot) slot.scrollTop = 0;
    }
    function showDw(tab) {
        var dw = document.getElementById("lb-dw");
        if (!dw) return;
        dw.querySelectorAll("[data-lb-dw-tab]").forEach(function (b) { var on = b.getAttribute("data-lb-dw-tab") === tab; b.classList.toggle("is-active", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
        dw.querySelectorAll("[data-lb-dw-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-lb-dw-panel") !== tab; });
    }
    function renumber(col) {
        var kind = col.getAttribute("data-lb-stops");
        col.querySelectorAll(".lb-stop").forEach(function (card, i) { card.querySelector(".lb-stop__title").textContent = kind + " " + (i + 1); });
    }
    function chipHtml(label) {
        var span = document.createElement("span");
        span.className = "emp-select-chip";
        span.innerHTML = '<span></span><button type="button" class="emp-select-chip__x" data-lb-chip-x><svg viewBox="0 0 16 16" aria-hidden="true"><use href="#i-chip-x"></use></svg></button>';
        span.firstChild.textContent = label;
        span.lastChild.setAttribute("aria-label", "Remove " + label);
        return span;
    }
    document.addEventListener("input", function (e) {
        var input = e.target;
        var field = input.closest && input.closest("[data-lb-multi]");
        if (!field || !input.value) return;
        var picks = field.querySelector(".emp-input__picks");
        var exists = Array.prototype.some.call(picks.children, function (c) { return c.firstChild.textContent === input.value; });
        if (!exists) picks.appendChild(chipHtml(input.value));
        field.querySelector(".emp-input").classList.add("has-picks");
        input.value = "";
    });
    document.addEventListener("click", function (e) {
        var t = e.target;
        var x = t.closest("[data-lb-chip-x]");
        if (x) { var box = x.closest(".emp-input"); x.closest(".emp-select-chip").remove(); if (box && !box.querySelector(".emp-select-chip")) box.classList.remove("has-picks"); return; }
        var go = t.closest("[data-lb-step-go]");
        if (go) { setStep(Number(go.getAttribute("data-lb-step-go"))); return; }
        var tab = t.closest("[data-lb-dw-tab]");
        if (tab) { showDw(tab.getAttribute("data-lb-dw-tab")); return; }
        var addStop = t.closest("[data-lb-add-stop]");
        if (addStop) {
            var col = addStop.closest("[data-lb-stops]");
            var cards = col.querySelectorAll(".lb-stop");
            var src = cards[cards.length - 1];
            if (!src) return;
            var copy = src.cloneNode(true);
            copy.querySelectorAll("input.emp-input__control").forEach(function (i) { if (!i.readOnly) i.value = ""; });
            copy.querySelectorAll(".emp-select-chip").forEach(function (c) { c.remove(); });
            copy.querySelectorAll(".emp-input--multi").forEach(function (b) { b.classList.remove("has-picks"); });
            copy.querySelectorAll(".emp-date__value").forEach(function (v) { v.textContent = "MM/DD/YYYY hh:mm"; v.classList.add("is-empty"); });
            col.insertBefore(copy, addStop);
            renumber(col);
            return;
        }
        var stopX = t.closest("[data-lb-stop-x]");
        if (stopX) {
            var c2 = stopX.closest("[data-lb-stops]");
            if (c2.querySelectorAll(".lb-stop").length < 2) { toast("saveFailed"); return; }
            stopX.closest(".lb-stop").remove();
            renumber(c2);
            return;
        }
        var rowX = t.closest("[data-lb-row-x]");
        if (rowX) { rowX.closest(".lb-mtable__row").remove(); toast("deleted"); return; }
        var userX = t.closest("[data-lb-user-x]");
        if (userX) { userX.closest(".lb-user").remove(); return; }
        if (t.closest("[data-lb-assign]")) {
            var group = t.closest(".lb-group");
            var pick = group.querySelector(".lb-user-pick input");
            if (!pick || !pick.value) return;
            var u = document.createElement("div");
            u.className = "lb-user";
            u.innerHTML = '<span></span><span class="emp-table__muted">12/01/2026 12:30</span><button class="lb-plain lb-icobtn" type="button" aria-label="Remove user" data-lb-user-x><svg class="lb-ico" viewBox="0 0 16 16"><use href="#i-chip-x"></use></svg></button>';
            u.firstChild.textContent = pick.value;
            group.querySelector("[data-lb-users]").appendChild(u);
            pick.value = "";
            return;
        }
        if (t.closest("[data-lb-calc]")) {
            var vals = { "Total miles": "412 mi", "Total time": "6h 40m", "Rate / mile": "$ 0.97", "Carrier pay / mile": "$ 0.49" };
            t.closest(".lb-tot").querySelectorAll(".lb-tot__kv").forEach(function (kv) { var k = kv.firstChild.textContent; if (vals[k]) kv.lastChild.textContent = vals[k]; });
            return;
        }
        if (t.closest("[data-lb-apply]")) { toast("updated", "Auto chain"); return; }
    });
    var dragged = null;
    document.addEventListener("dragstart", function (e) { var c = e.target.closest && e.target.closest(".lb-stop"); if (!c) return; dragged = c; c.classList.add("is-dragging"); e.dataTransfer.effectAllowed = "move"; });
    document.addEventListener("dragend", function () { if (dragged) { dragged.classList.remove("is-dragging"); renumber(dragged.closest("[data-lb-stops]")); } dragged = null; });
    document.addEventListener("dragover", function (e) {
        if (!dragged) return;
        var col = e.target.closest && e.target.closest("[data-lb-stops]");
        if (!col || col !== dragged.closest("[data-lb-stops]")) return;
        e.preventDefault();
        var over = e.target.closest(".lb-stop");
        if (!over || over === dragged) return;
        var r = over.getBoundingClientRect();
        col.insertBefore(dragged, e.clientY < r.top + r.height / 2 ? over : over.nextSibling);
    });


    window.lbForms = { STACK: STACK, setStep: setStep, showDw: showDw };

    /* Pages without the Load Board script (Loads): open, stack and submit these modals here. */
    if (document.getElementById("lb")) return;
    document.addEventListener("click", function (e) {
        var opener = e.target.closest("[data-lb-open], [data-ld-open]");
        if (!opener || !window.empOverlay) return;
        var id = opener.getAttribute("data-lb-open") || opener.getAttribute("data-ld-open");
        if (id === "lb-dl") setStep(1);
        if (!opener.hasAttribute("data-lb-open")) return;
        e.preventDefault();
        if (window.empCloseMenus) window.empCloseMenus();
        if (id === "preview") { var seed = document.getElementById("ld-preview-open"); if (seed) seed.click(); return; }
        var target = document.getElementById(id);
        if (!target) return;
        var stack = opener.closest(".emp-overlay");
        if (stack && stack !== target) target.style.zIndex = String(1100 + document.querySelectorAll(".emp-overlay.is-open").length);
        window.empOverlay.open(target);
    });
    document.addEventListener("submit", function (e) {
        var form = e.target.closest(".emp-overlay form[data-lb-toast]");
        if (!form) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var overlay = form.closest(".emp-overlay");
        window.empOverlay.close(overlay);
        toast(form.getAttribute("data-lb-toast"), overlay.querySelector(".emp-mw__title").textContent);
    }, true);
})();
