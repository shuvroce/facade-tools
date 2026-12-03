(function () {
    "use strict";

    const T = window.T;
    const widthEl = T.$("#gs-width");
    const heightEl = T.$("#gs-height");
    const thicknessEl = T.$("#gs-thickness");
    const typeEl = T.$("#gs-type");
    const loadEl = T.$("#gs-load");
    const durationEl = T.$("#gs-duration");
    const limitEl = T.$("#gs-limit");
    const formEl = T.$("#strength-form");

    const COEFFICIENTS = [
        [1.0, 0.2874, 0.0444],
        [1.2, 0.3762, 0.0616],
        [1.4, 0.4534, 0.0770],
        [1.6, 0.5172, 0.0906],
        [1.8, 0.5688, 0.1017],
        [2.0, 0.6102, 0.1106],
        [2.5, 0.6800, 0.1230],
        [3.0, 0.7134, 0.1336],
        [4.0, 0.7410, 0.1400],
        [5.0, 0.7470, 0.1415],
        [10.0, 0.7495, 0.1420]
    ];

    const GLASS = {
        an: { name: "Annealed", allowable: 16.6, longFactor: 0.43 },
        hs: { name: "Heat-strengthened", allowable: 36.5, longFactor: 0.65 },
        ft: { name: "Fully tempered", allowable: 73.0, longFactor: 0.75 }
    };

    function coefficients(aspect) {
        if (aspect <= COEFFICIENTS[0][0]) {
            return { stress: COEFFICIENTS[0][1], deflection: COEFFICIENTS[0][2] };
        }
        const last = COEFFICIENTS[COEFFICIENTS.length - 1];
        if (aspect >= last[0]) {
            return { stress: last[1], deflection: last[2] };
        }
        for (let i = 1; i < COEFFICIENTS.length; i++) {
            if (aspect <= COEFFICIENTS[i][0]) {
                const a = COEFFICIENTS[i - 1];
                const b = COEFFICIENTS[i];
                const f = (aspect - a[0]) / (b[0] - a[0]);
                return {
                    stress: a[1] + f * (b[1] - a[1]),
                    deflection: a[2] + f * (b[2] - a[2])
                };
            }
        }
        return { stress: last[1], deflection: last[2] };
    }

    function calculate() {
        const width = T.num(widthEl);
        const height = T.num(heightEl);
        const thickness = T.num(thicknessEl);
        const loadKpa = T.num(loadEl);
        const type = GLASS[typeEl.value];
        const duration = durationEl.value;
        const limit = T.num(limitEl);
        const resultEl = T.$("#gs-result");
        const subEl = T.$("#gs-sub");
        const statusEl = T.$("#gs-status");
        const kv = T.$("#gs-kv");

        if (![width, height, thickness, loadKpa, limit].every(function (v) { return Number.isFinite(v) && v > 0; })) {
            resultEl.textContent = "—";
            subEl.textContent = "Check the inputs";
            statusEl.className = "status neutral";
            statusEl.textContent = "Awaiting input";
            kv.innerHTML = "";
            return;
        }

        const shortSpan = Math.min(width, height);
        const longSpan = Math.max(width, height);
        const aspect = longSpan / shortSpan;
        const coef = coefficients(aspect);
        const q = loadKpa * 0.001;
        const stress = coef.stress * q * longSpan * longSpan / (thickness * thickness);
        const deflection = coef.deflection * q * Math.pow(longSpan, 4) / (72000 * Math.pow(thickness, 3));
        const durationFactor = duration === "long" ? type.longFactor : 1.0;
        const allowableStress = type.allowable * durationFactor;
        const allowableDeflection = shortSpan / limit;
        const stressUtil = stress / allowableStress;
        const deflectionUtil = deflection / allowableDeflection;
        const maxUtil = Math.max(stressUtil, deflectionUtil);
        const passed = maxUtil <= 1.0;

        resultEl.textContent = T.fmt(maxUtil * 100, 1);
        subEl.textContent = "Aspect ratio " + T.fmt(aspect, 2) + " · " + type.name +
            (duration === "long" ? " · long duration" : " · short duration");
        statusEl.className = "status " + (passed ? "good" : "bad");
        statusEl.textContent = passed ? "Passes preliminary check" : "Fails preliminary check";

        kv.innerHTML = [
            ["Max stress", T.fmt(stress, 2) + " MPa"],
            ["Allowable stress", T.fmt(allowableStress, 2) + " MPa"],
            ["Stress utilisation", T.fmt(stressUtil * 100, 1) + " %"],
            ["Max deflection", T.fmt(deflection, 2) + " mm"],
            ["Deflection limit", T.fmt(allowableDeflection, 2) + " mm"],
            ["Deflection utilisation", T.fmt(deflectionUtil * 100, 1) + " %"]
        ].map(function (row) {
            return '<div class="kv-row"><span class="k">' + row[0] + '</span><span class="v">' + row[1] + "</span></div>";
        }).join("");
    }

    [widthEl, heightEl, thicknessEl, loadEl].forEach(function (el) {
        el.addEventListener("input", calculate);
    });
    [typeEl, durationEl, limitEl].forEach(function (el) {
        el.addEventListener("change", calculate);
    });

    formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });

    formEl.addEventListener("reset", function () {
        setTimeout(function () {
            widthEl.value = "1000";
            heightEl.value = "1500";
            thicknessEl.value = "12";
            typeEl.value = "an";
            loadEl.value = "1.0";
            durationEl.value = "short";
            limitEl.value = "175";
            calculate();
        }, 0);
    });

    calculate();
})();

