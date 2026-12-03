(function () {
    "use strict";

    const T = window.T;
    const presetEl = T.$("#shgc-preset");
    const vltEl = T.$("#shgc-vlt");
    const shgcEl = T.$("#shgc-shgc");
    const uEl = T.$("#shgc-u");
    const formEl = T.$("#shgc-form");

    const PRESETS = {
        "custom": { label: "Custom values", vlt: 0.70, shgc: 0.40, u: 1.6 },
        "clear-6": { label: "Clear monolithic 6 mm", vlt: 0.88, shgc: 0.82, u: 5.8 },
        "bronze-6": { label: "Bronze tinted 6 mm", vlt: 0.55, shgc: 0.62, u: 5.8 },
        "grey-6": { label: "Grey tinted 6 mm", vlt: 0.43, shgc: 0.55, u: 5.8 },
        "green-6": { label: "Green tinted 6 mm", vlt: 0.73, shgc: 0.68, u: 5.8 },
        "lam-clear": { label: "Clear laminated 6.38 mm", vlt: 0.85, shgc: 0.75, u: 5.7 },
        "clear-double": { label: "Clear double 6 / 12 / 6", vlt: 0.78, shgc: 0.70, u: 2.8 },
        "lowe-double": { label: "Low-E double 6 / 12 / 6", vlt: 0.70, shgc: 0.40, u: 1.6 },
        "lowe-argon-double": { label: "Low-E argon double 6 / 16 / 6", vlt: 0.70, shgc: 0.38, u: 1.3 },
        "solar-double": { label: "Solar control double 6 / 12 / 6", vlt: 0.40, shgc: 0.25, u: 1.5 },
        "lowe-triple": { label: "Low-E argon triple 6 / 12 / 6 / 12 / 6", vlt: 0.65, shgc: 0.30, u: 0.8 }
    };

    function fillPresets() {
        presetEl.innerHTML = Object.keys(PRESETS).map(function (key) {
            return '<option value="' + key + '">' + PRESETS[key].label + "</option>";
        }).join("");
    }

    function setValues(preset) {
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
            ["VLT / SHGC ratio", T.fmt(vlt / shgc, 2)]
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
