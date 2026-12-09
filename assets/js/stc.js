(function () {
    "use strict";

    const T = window.T;
    const typeEl = T.$("#stc-type");
    const presetEl = T.$("#stc-preset");
    const fieldsEl = T.$("#stc-fields");
    const formEl = T.$("#stc-form");

    const CONFIGS = {
        single: {
            fields: [["t1", "Glass thickness (mm)", "number", 6]]
        },
        laminated: {
            fields: [
                ["t1", "Thickness of each ply (mm)", "number", 6],
                ["interlayer", "Interlayer (mm)", "interlayer", 0.38]
            ]
        },
        double: {
            fields: [
                ["t1", "Pane 1 (mm)", "number", 6],
                ["gap1", "Gap (mm)", "number", 12],
                ["t2", "Pane 2 (mm)", "number", 6]
            ]
        },
        "laminated-double": {
            fields: [
                ["t1", "Thickness of each ply (mm)", "number", 6],
                ["interlayer", "Interlayer (mm)", "interlayer", 0.38],
                ["gap1", "Gap (mm)", "number", 12],
                ["t2", "Pane 2 (mm)", "number", 6]
            ]
        },
        triple: {
            fields: [
                ["t1", "Pane 1 (mm)", "number", 6],
                ["gap1", "Gap 1 (mm)", "number", 12],
                ["t2", "Pane 2 (mm)", "number", 6],
                ["gap2", "Gap 2 (mm)", "number", 12],
                ["t3", "Pane 3 (mm)", "number", 6]
            ]
        }
    };

    const PRESETS = {
        "6-single": { type: "single", v: { t1: 6 } },
        "10-single": { type: "single", v: { t1: 10 } },
        "6.38-laminated": { type: "laminated", v: { t1: 6, interlayer: 0.38 } },
        "6-12-6": { type: "double", v: { t1: 6, t2: 6, gap1: 12 } },
        "6-16-6": { type: "double", v: { t1: 6, t2: 6, gap1: 16 } },
        "6.38-12-6": { type: "laminated-double", v: { t1: 6, interlayer: 0.38, t2: 6, gap1: 12 } },
        "8-12-8": { type: "double", v: { t1: 8, t2: 8, gap1: 12 } },
        "6-12-6-12-6": { type: "triple", v: { t1: 6, t2: 6, t3: 6, gap1: 12, gap2: 12 } },
        "6-16-6-16-6": { type: "triple", v: { t1: 6, t2: 6, t3: 6, gap1: 16, gap2: 16 } }
    };

    const INTERLAYER_MASS = { "0.38": 0.4, "0.76": 0.8, "1.52": 1.5 };
    const INTERLAYER_CORR = { "0.38": 3.5, "0.76": 4.5, "1.52": 6.0 };

    function fieldHtml(field) {
        const id = field[0];
        const label = field[1];
        const kind = field[2];
        const value = field[3];
        let input = "";
        if (kind === "interlayer") {
            input = '<select id="stc-' + id + '">' +
                '<option value="0.38"' + (Number(value) === 0.38 ? " selected" : "") + '>0.38 mm</option>' +
                '<option value="0.76"' + (Number(value) === 0.76 ? " selected" : "") + '>0.76 mm</option>' +
                '<option value="1.52"' + (Number(value) === 1.52 ? " selected" : "") + '>1.52 mm</option>' +
                "</select>";
        } else {
            input = '<input id="stc-' + id + '" type="number" min="0" step="0.1" value="' + value + '">';
        }
        return '<div class="field"><label for="stc-' + id + '">' + label + "</label>" + input + "</div>";
    }

    function renderFields() {
        const config = CONFIGS[typeEl.value] || CONFIGS.double;
        fieldsEl.innerHTML = config.fields.map(fieldHtml).join("");
        fieldsEl.querySelectorAll("input, select").forEach(function (el) {
            el.addEventListener("input", function () {
                presetEl.value = "custom";
                calculate();
            });
            el.addEventListener("change", function () {
                presetEl.value = "custom";
                calculate();
            });
        });
    }

    function gapCorrection(gap) {
        if (gap < 6) return 2.5;
        if (gap < 12) return 4;
        if (gap <= 20) return 5;
        return 4.5;
    }

    function calculate() {
        const type = typeEl.value;
        const t1 = T.num("stc-t1");
        const t2 = T.num("stc-t2");
        const t3 = T.num("stc-t3");
        const gap1 = T.num("stc-gap1");
        const gap2 = T.num("stc-gap2");
        const interlayer = T.val("stc-interlayer");
        const resultEl = T.$("#stc-result");
        const subEl = T.$("#stc-sub");
        const kv = T.$("#stc-kv");
        const glassDensity = 2.5;

        let paneMasses = [];
        let gaps = [];
        let laminatedCorrection = 0;
        let description = "";

        if (type === "single") {
            if (!(t1 > 0)) return invalid();
            paneMasses = [t1 * glassDensity];
            description = t1 + " mm monolithic";
        } else if (type === "laminated") {
            if (!(t1 > 0)) return invalid();
            paneMasses = [2 * t1 * glassDensity + (INTERLAYER_MASS[interlayer] || 0)];
            laminatedCorrection = INTERLAYER_CORR[interlayer] || 0;
            description = t1 + " / " + interlayer + " / " + t1 + " mm laminated";
        } else if (type === "double") {
            if (!(t1 > 0) || !(t2 > 0) || !(gap1 > 0)) return invalid();
            paneMasses = [t1 * glassDensity, t2 * glassDensity];
            gaps = [gap1];
            description = t1 + " / " + gap1 + " / " + t2 + " mm";
        } else if (type === "laminated-double") {
            if (!(t1 > 0) || !(t2 > 0) || !(gap1 > 0)) return invalid();
            paneMasses = [2 * t1 * glassDensity + (INTERLAYER_MASS[interlayer] || 0), t2 * glassDensity];
            gaps = [gap1];
            laminatedCorrection = INTERLAYER_CORR[interlayer] || 0;
            description = "(" + t1 + " / " + interlayer + " / " + t1 + ") / " + gap1 + " / " + t2 + " mm";
        } else {
            if (!(t1 > 0) || !(t2 > 0) || !(t3 > 0) || !(gap1 > 0) || !(gap2 > 0)) return invalid();
            paneMasses = [t1 * glassDensity, t2 * glassDensity, t3 * glassDensity];
            gaps = [gap1, gap2];
            description = t1 + " / " + gap1 + " / " + t2 + " / " + gap2 + " / " + t3 + " mm";
        }

        function invalid() {
            resultEl.textContent = "—";
            subEl.textContent = "Check the build-up";
            kv.innerHTML = "";
        }

        const totalMass = paneMasses.reduce(function (a, b) { return a + b; }, 0);
        const averageMass = totalMass / paneMasses.length;
        const base = 20 * Math.log10(Math.max(averageMass, 0.1)) + 7.0;
        const gapTotal = gaps.reduce(function (sum, gap) { return sum + gapCorrection(gap); }, 0);
        const estimate = T.clamp(base + gapTotal + laminatedCorrection, 20, 55);
        const stc = Math.round(estimate);

        resultEl.textContent = String(stc);
        subEl.textContent = description;

        kv.innerHTML = [
            ["Total pane mass", T.fmt(totalMass, 2) + " kg/m²"],
            ["Average pane mass", T.fmt(averageMass, 2) + " kg/m²"],
            ["Cavity correction", "+" + T.fmt(gapTotal, 1) + " dB"],
            ["Laminated correction", "+" + T.fmt(laminatedCorrection, 1) + " dB"]
        ].map(function (row) {
            return '<div class="kv-row"><span class="k">' + row[0] + '</span><span class="v">' + row[1] + "</span></div>";
        }).join("");
    }

    function applyPreset(name) {
        const preset = PRESETS[name];
        if (!preset) return;
        typeEl.value = preset.type;
        renderFields();
        Object.keys(preset.v).forEach(function (key) {
            const el = T.$("#stc-" + key);
            if (el) el.value = preset.v[key];
        });
        calculate();
    }

    typeEl.addEventListener("change", function () {
        presetEl.value = "custom";
        renderFields();
        calculate();
    });

    presetEl.addEventListener("change", function () {
        if (presetEl.value === "custom") return;
        applyPreset(presetEl.value);
    });

    formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });

    formEl.addEventListener("reset", function () {
        setTimeout(function () {
            presetEl.value = "6-12-6";
            applyPreset("6-12-6");
        }, 0);
    });

    applyPreset("6-12-6");
})();
