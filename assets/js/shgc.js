(function () {
    "use strict";

    const T = window.T;
    const presetEl = T.$("#shgc-preset");
    const vltEl = T.$("#shgc-vlt");
    const shgcEl = T.$("#shgc-shgc");
    const uEl = T.$("#shgc-u");
    const formEl = T.$("#shgc-form");

    const clearFloat = {
        url: "https://www.guardianglass.com/content/dam/guardianindustriesholdings/collateral/apac/Leaflet_product_clearfloat_EN_TH_0620.pdf#page=1",
        label: "Guardian Clear Float, NFRC 2010"
    };
    const insulatingGlass = {
        url: "https://www.guardianglass.com/us/en/why-glass/build-with-glass/glass-functions/glass-with-high-light-transmission-for-high-visibility",
        label: "Guardian high-transmission glazing data"
    };
    const PRESETS = {
        custom: { label: "Custom values" },
        "clear-3": { label: "Guardian Clear Float, 3 mm", vlt: 0.90, shgc: 0.87, u: 5.8, source: clearFloat },
        "clear-6": { label: "Guardian Clear Float, 6 mm", vlt: 0.89, shgc: 0.82, u: 5.7, source: clearFloat },
        "clear-12": { label: "Guardian Clear Float, 12 mm", vlt: 0.87, shgc: 0.74, u: 5.5, source: clearFloat },
        "clear-double": { label: "Guardian clear / 12.7 mm argon / clear (6 mm lites)", vlt: 0.80, shgc: 0.74, u: 0.47 * 5.678263, source: insulatingGlass },
        "sn68-double": { label: "Guardian SN 68 on clear / 12.7 mm argon / clear (6 mm lites)", vlt: 0.68, shgc: 0.37, u: 0.25 * 5.678263, source: insulatingGlass }
    };

    function fillPresets() {
        presetEl.innerHTML = Object.keys(PRESETS).map(function (key) {
            return '<option value="' + key + '">' + PRESETS[key].label + "</option>";
        }).join("");
    }

    function setValues(preset) {
        if (!preset.source) {
            calculate();
            return;
        }
        vltEl.value = preset.vlt;
        shgcEl.value = preset.shgc;
        uEl.value = preset.u;
        calculate();
    }

    function calculate() {
        const vlt = T.num(vltEl);
        const shgc = T.num(shgcEl);
        const u = T.num(uEl);
        const resultEl = T.$("#shgc-result");
        const subEl = T.$("#shgc-sub");
        const kv = T.$("#shgc-kv");
        const source = T.$("#shgc-source");
        const preset = PRESETS[presetEl.value];
        source.hidden = !preset.source;
        source.textContent = preset.source ? preset.source.label : "";
        if (preset.source) source.href = preset.source.url;
        else source.removeAttribute("href");

        if (![vlt, shgc, u].every(function (v) { return Number.isFinite(v); }) ||
            vlt < 0 || vlt > 1 || shgc < 0 || shgc > 1 || u <= 0) {
            resultEl.textContent = "—";
            subEl.textContent = "Check the values";
            kv.innerHTML = "";
            return;
        }

        const sc = shgc / 0.87;
        resultEl.textContent = T.fmt(shgc, 2);
        subEl.textContent = PRESETS[presetEl.value] ? PRESETS[presetEl.value].label : "Custom values";

        kv.innerHTML = [
            ["Visible light transmission", T.fmt(vlt * 100, 1) + " %"],
            ["Shading coefficient", T.fmt(sc, 2)],
            ["U-value", T.fmt(u, 2) + " W/m²·K"],
            ["Light-to-solar gain (VLT / SHGC)", shgc > 0 ? T.fmt(vlt / shgc, 2) : "Undefined"]
        ].map(function (row) {
            return '<div class="kv-row"><span class="k">' + row[0] + '</span><span class="v">' + row[1] + "</span></div>";
        }).join("");
    }

    presetEl.addEventListener("change", function () {
        const preset = PRESETS[presetEl.value];
        if (preset) setValues(preset);
    });

    [vltEl, shgcEl, uEl].forEach(function (el) {
        el.addEventListener("input", function () {
            presetEl.value = "custom";
            calculate();
        });
    });

    formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });

    formEl.addEventListener("reset", function () {
        setTimeout(function () {
            presetEl.value = "clear-double";
            setValues(PRESETS["clear-double"]);
        }, 0);
    });

    fillPresets();
    presetEl.value = "clear-double";
    setValues(PRESETS["clear-double"]);
})();
