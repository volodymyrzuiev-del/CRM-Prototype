/* Loads — adaptive prototype.
   Table view: columns hide by priority when the table gets narrow; every hidden value stays in "Full info".
   Cards view: the same loads as cards, the grid re-flows by width. */
(function () {
    var VIEW = document.body.getAttribute("data-ld-view") || "table";
    var root = document.getElementById("lda");
    if (!root) return;

    /* Column config. hide: order in which the column leaves the table (1 = first). null = never hidden. */
    var COLS = [
        { key: "pro",      label: "Pro",           min: 96,  fr: 100, hide: null, filter: "Search by Pro" },
        { key: "truck",    label: "Truck",         min: 96,  fr: 100, hide: 4,    filter: "Search by Truck #" },
        { key: "driver",   label: "Driver",        min: 170, fr: 180, hide: null, filter: "Search by Driver" },
        { key: "customer", label: "Customer",      min: 170, fr: 180, hide: 6,    filter: "Search by Customer" },
        { key: "miles",    label: "Miles",         min: 64,  fr: 64,  hide: 2,    filter: "" },
        { key: "pick",     label: "Pick",          min: 200, fr: 230, hide: null, filter: "City / State / Day" },
        { key: "drop",     label: "Drop",          min: 200, fr: 230, hide: null, filter: "City / State / Day" },
        { key: "brate",    label: "BRate",         min: 96,  fr: 104, hide: null, filter: "" },
        { key: "drate",    label: "DRate",         min: 96,  fr: 104, hide: 3,    filter: "" },
        { key: "payment",  label: "Payment",       min: 150, fr: 160, hide: 5,    filter: "Select" },
        { key: "status",   label: "Status",        min: 100, fr: 104, hide: null, filter: "Select" },
        { key: "canceled", label: "Canceled load", min: 100, fr: 104, hide: 1,    filter: "Select" }
    ];
    var ACTIONS_W = 76;

    var CITIES = [["Miami, FL 33133", "Atlanta, GA 30303"], ["Dallas, TX 75201", "Chicago, IL 60601"], ["Phoenix, AZ 85004", "Denver, CO 80202"], ["Columbus, OH 43215", "Nashville, TN 37203"], ["Newark, NJ 07102", "Boston, MA 02108"], ["Houston, TX 77002", "Memphis, TN 38103"]];
    var CARRIERS = [["MX New Carrier", "Jorge Martínez", "wer"], ["Blue Line LLC", "Anna Petrova", "S. Morgan"], ["Fast Lane Inc", "Tom Bob", "R. Green"], ["Eagle Freight", "Kate Lee", "J. Smith"]];
    var CUSTOMERS = [["TQL", "Mike Ross"], ["Coyote Logistics", "Sarah Kim"], ["XPO Logistics LLC", "Dan Brown"], ["American Group LLC", "Martin Lanquotes"]];
    var STATUSES = ["New", "En Route", "Delivered", "Paid"];
    var LOADS = [];
    for (var i = 0; i < 20; i++) {
        var c = CITIES[i % CITIES.length], k = CARRIERS[i % CARRIERS.length], u = CUSTOMERS[(i + 1) % CUSTOMERS.length];
        var otr = i % 2 === 0;
        LOADS.push({
            pro: "UA" + (1 + i % 3) + " | JSn", num: String(17013 + i), truck: String(123456 + i * 37),
            carrier: k[0], rep: k[1], driver: k[2], customer: u[0], contact: u[1],
            miles: String(320 + (i * 173) % 2200),
            pick: c[0], pickDate: "12/0" + (1 + i % 8) + "/2026 06:16", pickInfo: "Wt " + (1 + i % 5) * 400 + " lbs · " + (1 + i % 4) + " plt",
            drop: c[1], dropDate: "12/0" + (2 + i % 8) + "/2026 14:20", dropInfo: (1 + i % 6) + " pcs",
            brate: "$" + (1800 + i * 135).toLocaleString("en-US") + ".00", drate: "$" + (1500 + i * 110).toLocaleString("en-US") + ".00",
            pay: otr ? "otr" : "direct", payLabel: otr ? "OTR (received)" : "Direct",
            status: STATUSES[i % STATUSES.length], canceled: i % 7 === 3 ? "Yes" : "No", mine: i % 3 === 0
        });
    }

    var MENU = [["check-call.svg", "Check call", "ld-check"], ["edit-load.svg", "Edit load", "lb-load-update"], ["edit-dispatch.svg", "Edit dispatch", "lb-dl"], ["ap-ar.svg", "AP / AR", "ld-apar"], ["exclude-profit.svg", "Exclude profit", "ld-exclude"], ["change-profit.svg", "Change profit", "ld-profit"], ["split.svg", "Split the load", "ld-split"]];
    function menu() {
        return '<div class="emp-amenu"><button class="emp-amenu__hit" type="button" aria-label="Actions" aria-expanded="false"><span class="emp-amenu__dots"></span></button><span class="emp-amenu__list">' +
            MENU.map(function (m) { return '<button class="emp-amenu__item" type="button" data-ld-open="' + m[2] + '"><img src="icons/action-menu/' + m[0] + '" alt="" width="16" height="16">' + m[1] + '</button>'; }).join("") + '</span></div>';
    }
    var EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 5C6.5 5 2.7 9.1 1.5 12c1.2 2.9 5 7 10.5 7s9.3-4.1 10.5-7C21.3 9.1 17.5 5 12 5zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>';

    /* Cell content per column — the same markup is used in the table, the cards and Full info. */
    function val(key, l) {
        switch (key) {
            case "pro": return '<p><strong>' + l.pro + '</strong></p><p>' + l.num + '</p>';
            case "truck": return '<p>' + l.truck + '</p>';
            case "driver": return '<p class="emp-table__link">' + l.carrier + '</p><p>Rep: ' + l.rep + '</p><p>Driver: <span class="emp-table__link">' + l.driver + '</span></p>';
            case "customer": return '<p class="emp-table__link">' + l.customer + '</p><p>Contact: ' + l.contact + '</p>';
            case "miles": return '<p>' + l.miles + '</p>';
            case "pick": return '<p class="emp-table__link">' + l.pick + '</p><p>' + l.pickDate + '</p><p class="lda-muted">' + l.pickInfo + '</p>';
            case "drop": return '<p class="emp-table__link">' + l.drop + '</p><p>' + l.dropDate + '</p><p class="lda-muted">' + l.dropInfo + '</p>';
            case "brate": return '<p>' + l.brate + '</p>';
            case "drate": return '<p>' + l.drate + '</p>';
            case "payment": return '<span class="emp-pill emp-pill--' + l.pay + '">' + l.payLabel + '</span>';
            case "status": return '<p>' + l.status + '</p>';
            case "canceled": return '<p>' + l.canceled + '</p>';
        }
        return "";
    }
    function attrs(l, i) {
        return ' data-i="' + i + '" data-pro="' + (l.pro + " " + l.num).toLowerCase() + '" data-truck="' + l.truck + '" data-driver="' + (l.carrier + " " + l.rep + " " + l.driver).toLowerCase() +
            '" data-customer="' + (l.customer + " " + l.contact).toLowerCase() + '" data-pick="' + l.pick.toLowerCase() + '" data-drop="' + l.drop.toLowerCase() + '" data-payment="' + l.payLabel.toLowerCase() +
            '" data-status="' + l.status.toLowerCase() + '" data-canceled="' + l.canceled.toLowerCase() + '" data-mine="' + (l.mine ? 1 : 0) + '"';
    }

    var rows = document.getElementById("lda-rows");
    var head = document.getElementById("lda-head");
    var hiddenNow = [];

    if (VIEW === "table") {
        head.innerHTML = COLS.map(function (c) {
            var input = c.filter ? '<div class="emp-input"><input class="emp-input__control" type="text" placeholder="' + c.filter + '" data-ld-filter="' + c.key + '" aria-label="' + c.label + '"></div>' : '<div class="emp-input lda-ghost"><input class="emp-input__control" type="text" disabled aria-hidden="true"></div>';
            return '<div class="emp-field emp-field--sm" data-col="' + c.key + '"><div class="emp-field__title"><span class="emp-field__label">' + c.label + '</span></div>' + input + '</div>';
        }).join("") + '<span data-col="actions"></span>';
        rows.innerHTML = LOADS.map(function (l, i) {
            return '<div class="emp-table__row" role="row"' + attrs(l, i) + '>' + COLS.map(function (c) {
                return '<div class="emp-table__cell" data-col="' + c.key + '">' + val(c.key, l) + '</div>';
            }).join("") + '<div class="lda-actions" data-col="actions"><button class="lda-eye" type="button" data-lda-info="' + i + '" aria-label="Full info">' + EYE + '</button>' + menu() + '</div></div>';
        }).join("");
    } else {
        head.innerHTML = COLS.filter(function (c) { return c.filter; }).map(function (c) {
            return '<div class="emp-field emp-field--sm"><div class="emp-field__title"><span class="emp-field__label">' + c.label + '</span></div><div class="emp-input"><input class="emp-input__control" type="text" placeholder="' + c.filter + '" data-ld-filter="' + c.key + '" aria-label="' + c.label + '"></div></div>';
        }).join("");
        rows.innerHTML = LOADS.map(function (l, i) {
            var st = l.status === "Paid" ? "success" : l.status === "En Route" ? "warning" : l.status === "New" ? "otr" : "direct";
            return '<article class="lda-card' + (l.canceled === "Yes" ? " is-canceled" : "") + '"' + attrs(l, i) + '>' +
                '<header class="lda-card__head"><div class="lda-card__pro"><strong>' + l.num + '</strong><span>' + l.pro + '</span></div>' +
                '<span class="emp-pill emp-pill--' + st + '">' + l.status + '</span>' + (l.canceled === "Yes" ? '<span class="emp-pill emp-pill--alarm">Canceled</span>' : '') +
                '<span class="lda-card__spacer"></span><button class="lda-eye" type="button" data-lda-info="' + i + '" aria-label="Full info">' + EYE + '</button>' + menu() + '</header>' +
                '<div class="lda-card__route"><div><span class="lda-label">Pick</span>' + val("pick", l) + '</div><div class="lda-card__arrow" aria-hidden="true">→</div><div><span class="lda-label">Drop</span>' + val("drop", l) + '</div></div>' +
                '<div class="lda-card__parties"><div><span class="lda-label">Driver</span>' + val("driver", l) + '</div><div><span class="lda-label">Customer</span>' + val("customer", l) + '</div></div>' +
                '<dl class="lda-card__stats">' + [["Truck", l.truck], ["Miles", l.miles], ["BRate", l.brate], ["DRate", l.drate]].map(function (p) { return '<div><dt>' + p[0] + '</dt><dd>' + p[1] + '</dd></div>'; }).join("") +
                '<div class="lda-card__pay"><dt>Payment</dt><dd>' + val("payment", l) + '</dd></div></dl></article>';
        }).join("");
    }

    /* Priority hiding. */
    function layout() {
        if (VIEW !== "table") return;
        var w = rows.clientWidth || root.clientWidth;
        var hidden = {};
        var order = COLS.filter(function (c) { return c.hide; }).sort(function (a, b) { return a.hide - b.hide; });
        function need() { return COLS.reduce(function (s, c) { return s + (hidden[c.key] ? 0 : c.min); }, ACTIONS_W); }
        for (var n = 0; n < order.length && need() > w; n++) hidden[order[n].key] = true;
        var tracks = COLS.filter(function (c) { return !hidden[c.key]; }).map(function (c) { return "minmax(" + c.min + "px, " + c.fr + "fr)"; });
        tracks.push(ACTIONS_W + "px");
        root.style.setProperty("--emp-cols", tracks.join(" "));
        root.querySelectorAll("[data-col]").forEach(function (el) { el.classList.toggle("is-col-hidden", !!hidden[el.getAttribute("data-col")]); });
        hiddenNow = COLS.filter(function (c) { return hidden[c.key]; });
        var chip = document.getElementById("lda-hidden");
        var px = document.getElementById("lda-width");
        if (px) px.textContent = Math.round(window.innerWidth) + " px";
        if (chip) {
            chip.hidden = !hiddenNow.length;
            chip.querySelector("[data-lda-count]").textContent = "+" + hiddenNow.length;
            chip.title = "Hidden at this width: " + hiddenNow.map(function (c) { return c.label; }).join(", ") + ". Open Full info (eye icon) to see them.";
            chip.querySelector("[data-lda-list]").textContent = hiddenNow.map(function (c) { return c.label; }).join(", ");
        }
        paint();
    }

    /* Filters (hidden columns drop their filter value so rows do not vanish for no visible reason). */
    function paint() {
        var f = {};
        document.querySelectorAll("[data-ld-filter]").forEach(function (inp) {
            var box = inp.closest("[data-col]");
            if (box && box.classList.contains("is-col-hidden")) return;
            var v = inp.value.trim().toLowerCase().replace(/í/g, "i");
            if (v) f[inp.getAttribute("data-ld-filter")] = v;
        });
        var mine = document.getElementById("ld-mine");
        var shown = 0;
        Array.prototype.forEach.call(rows.children, function (row) {
            var ok = true;
            Object.keys(f).forEach(function (key) {
                var d = (row.getAttribute("data-" + key) || "").replace(/í/g, "i");
                if (d.indexOf(f[key]) === -1) ok = false;
            });
            if (mine && mine.checked && row.getAttribute("data-mine") !== "1") ok = false;
            row.hidden = !ok;
            if (ok) shown++;
        });
        var range = document.querySelector("[data-emp-show-range]");
        if (range) range.textContent = shown ? "1-" + shown : "0";
    }
    document.addEventListener("input", function (e) { if (e.target.matches("[data-ld-filter]")) paint(); });
    var mineToggle = document.getElementById("ld-mine");
    if (mineToggle) mineToggle.addEventListener("change", paint);

    /* Full info. */
    var info = document.getElementById("lda-info");
    function openInfo(i) {
        var l = LOADS[i];
        var hiddenKeys = hiddenNow.map(function (c) { return c.key; });
        document.getElementById("lda-info-title").textContent = "Load " + l.num + " — Full info";
        var item = function (c) { return '<div class="lda-info__item' + (hiddenKeys.indexOf(c.key) > -1 ? " is-hidden-col" : "") + '"><span class="lda-label">' + c.label + '</span><div class="lda-info__val">' + val(c.key, l) + '</div></div>'; };
        var html = "";
        if (hiddenKeys.length) {
            html += '<p class="lda-info__note">Hidden in the table at this screen width</p><div class="lda-info__grid">' + COLS.filter(function (c) { return hiddenKeys.indexOf(c.key) > -1; }).map(item).join("") + '</div><p class="lda-info__note">All fields</p>';
        }
        html += '<div class="lda-info__grid">' + COLS.map(item).join("") + '</div>';
        document.getElementById("lda-info-body").innerHTML = html;
        info.classList.add("is-open");
        document.body.style.overflow = "hidden";
    }
    function closeAll() {
        document.querySelectorAll(".emp-overlay.is-open").forEach(function (o) { o.classList.remove("is-open"); });
        document.body.style.overflow = "";
    }
    document.addEventListener("click", function (e) {
        var eye = e.target.closest("[data-lda-info]");
        if (eye) { openInfo(+eye.getAttribute("data-lda-info")); return; }
        if (e.target.closest("[data-lda-close]") || e.target === info) { closeAll(); return; }
        var opener = e.target.closest("[data-ld-open]");
        if (opener) {
            if (window.empCloseMenus) window.empCloseMenus();
            var o = document.getElementById(opener.getAttribute("data-ld-open"));
            if (o) { closeAll(); o.classList.add("is-open"); document.body.style.overflow = "hidden"; }
        }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
    document.addEventListener("submit", function (e) { if (e.target.closest(".emp-overlay form")) { e.preventDefault(); closeAll(); } });

    if (window.ResizeObserver) new ResizeObserver(layout).observe(root);
    window.addEventListener("resize", layout);
    layout();
    paint();
})();
