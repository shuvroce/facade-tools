(function () {
    "use strict";

    const T = window.T;
    const presetEl = T.$("#u-preset");
    const panesEl = T.$("#u-panes");
    const gasEl = T.$("#u-gas");
    const t1El = T.$("#u-t1");
    const t2El = T.$("#u-t2");
    const t3El = T.$("#u-t3");
    const c1El = T.$("#u-c1");
    const c2El = T.$("#u-c2");
    const loweEl = T.$("#u-lowe");
    const emissivityEl = T.$("#u-emissivity");
    const formEl = T.$("#u-form");
    const t3Field = T.$("#u-t3-field");
    const c2Field = T.$("#u-c2-field");

    const GASES = {
        air: { rho: 1.232, mu: 1.761e-5, lambda: 0.02496, cp: 1008 },
        argon: { rho: 1.699, mu: 2.164e-5, lambda: 0.01684, cp: 519 },
        krypton: { rho: 3.560, mu: 2.400e-5, lambda: 0.00900, cp: 245 },
        xenon: { rho: 5.689, mu: 2.226e-5, lambda: 0.00529, cp: 161 }
    };

    const PRESETS = {
        "4-16-4-air": { panes: 2, t1: 4, t2: 4, t3: 4, c1: 16, c2: 12, gas: "air", lowe: false, eps: 0.05 },
        "4-16-4-argon-lowe": { panes: 2, t1: 4, t2: 4, t3: 4, c1: 16, c2: 12, gas: "argon", lowe: true, eps: 0.05 },
        "6-12-6-air": { panes: 2, t1: 6, t2: 6, t3: 6, c1: 12, c2: 12, gas: "air", lowe: false, eps: 0.05 },
        "6-16-6-argon-lowe": { panes: 2, t1: 6, t2: 6, t3: 6, c1: 16, c2: 12, gas: "argon", lowe: true, eps: 0.05 },
        "6-12-6-12-6-argon-lowe": { panes: 3, t1: 6, t2: 6, t3: 6, c1: 12, c2: 12, gas: "argon", lowe: true, eps: 0.05 }
    };

    function updateVisibility() {
        const panes = parseInt(panesEl.value, 10);
        if (panes === 3) {
            T.show(t3Field);
            T.show(c2Field);
        } else {
            T.hide(t3Field);
            T.hide(c2Field);
        }
        emissivityEl.disabled = !loweEl.checked;
    }

    function gasConductance(spaceM, deltaT, gas) {
        const g = GASES[gas];
        const Tm = 283;
        const gr = 9.81 * Math.pow(spaceM, 3) * deltaT * g.rho * g.rho / (Tm * g.mu * g.mu);
        const pr = g.mu * g.cp / g.lambda;
        const nu = Math.max(1, 0.035 * Math.pow(gr * pr, 0.38));
        return nu * g.lambda / spaceM;
    }

    function calculate() {
        const panes = parseInt(panesEl.value, 10);
        const t1 = T.num(t1El);
        const t2 = T.num(t2El);
        const t3 = T.num(t3El);
        const c1 = T.num(c1El);
        const c2 = T.num(c2El);
        const gas = gasEl.value;
        const lowe = loweEl.checked;
        const epsCoat = T.num(emissivityEl);
        const resultEl = T.$("#u-result");
        const subEl = T.$("#u-sub");
        const kv = T.$("#u-kv");
        const cavEl = T.$("#u-cavities");

        const thicknesses = panes === 3 ? [t1, t2, t3] : [t1, t2];
        const spaces = panes === 3 ? [c1, c2] : [c1];

        if (thicknesses.some(function (v) { return !Number.isFinite(v) || v <= 0; }) ||
            spaces.some(function (v) { return !Number.isFinite(v) || v <= 0; }) ||
            (lowe && (!Number.isFinite(epsCoat) || epsCoat <= 0 || epsCoat > 1))) {
            resultEl.textContent = "—";
            subEl.textContent = "Check the build-up";
            kv.innerHTML = "";
            cavEl.innerHTML = "";
            return;
        }

        const sigma = 5.67e-8;
        const Tm = 283;
        const cavityCount = spaces.length;
        let deltaT = spaces.map(function () { return 15 / cavityCount; });
        let cavities = [];

        for (let iter = 0; iter < 40; iter++) {
            cavities = spaces.map(function (width, index) {
                const eps1 = 0.837;
                const eps2 = lowe ? epsCoat : 0.837;
                const hr = 4 * sigma * Math.pow(Tm, 3) / (1 / eps1 + 1 / eps2 - 1);
                const hg = gasConductance(width / 1000, deltaT[index], gas);
                const hs = hr + hg;
                return { width: width, gas: gas, hr: hr, hg: hg, hs: hs, r: 1 / hs };
            });

            const sumR = cavities.reduce(function (sum, cavity) { return sum + cavity.r; }, 0);
            const next = cavities.map(function (cavity) { return 15 * cavity.r / sumR; });
            const diff = Math.max.apply(null, next.map(function (v, i) { return Math.abs(v - deltaT[i]); }));
            deltaT = next;
            if (diff < 1e-7) break;
        }

        const glassR = thicknesses.reduce(function (sum, t) { return sum + (t / 1000) / 1.0; }, 0);
        const cavityR = cavities.reduce(function (sum, cavity) { return sum + cavity.r; }, 0);
        const totalR = 1 / 25 + glassR + cavityR + 1 / 7.7;
        const uValue = 1 / totalR;
        const totalThickness = thicknesses.reduce(function (a, b) { return a + b; }, 0) +
            spaces.reduce(function (a, b) { return a + b; }, 0);

        resultEl.textContent = uValue.toFixed(1);
        subEl.textContent = thicknesses.join(" / ") + " mm glass · " + spaces.join(" / ") + " mm " + gas +
            (lowe ? " · low-E" : "");

        kv.innerHTML = [
            ["Total thickness", T.fmt(totalThickness, 1) + " mm"],
            ["Total resistance", T.fmt(totalR, 3) + " m²·K/W"],
            ["Glass resistance", T.fmt(glassR, 4) + " m²·K/W"],
            ["Cavity resistance", T.fmt(cavityR, 3) + " m²·K/W"]
        ].map(function (row) {
            return '<div class="kv-row"><span class="k">' + row[0] + '</span><span class="v">' + row[1] + "</span></div>";
        }).join("");

        cavEl.innerHTML = '<table class="mini-table"><thead><tr><th>Cavity</th><th>h<sub>r</sub></th><th>h<sub>g</sub></th><th>h<sub>s</sub></th></tr></thead><tbody>' +
            cavities.map(function (cavity, index) {
                return "<tr><td>" + (index + 1) + " · " + T.fmt(cavity.width, 1) + " mm</td><td>" +
                    T.fmt(cavity.hr, 2) + "</td><td>" + T.fmt(cavity.hg, 2) + "</td><td>" +
                    T.fmt(cavity.hs, 2) + "</td></tr>";
            }).join("") + "</tbody></table>";
    }

    function applyPreset(name) {
        const preset = PRESETS[name];
        if (!preset) return;
        panesEl.value = String(preset.panes);
        t1El.value = preset.t1;
        t2El.value = preset.t2;
        t3El.value = preset.t3;
        c1El.value = preset.c1;
        c2El.value = preset.c2;
        gasEl.value = preset.gas;
        loweEl.checked = preset.lowe;
        emissivityEl.value = preset.eps;
        updateVisibility();
        calculate();
    }

    presetEl.addEventListener("change", function () {
        if (presetEl.value === "custom") {
            updateVisibility();
            calculate();
            return;
        }
        applyPreset(presetEl.value);
    });

    panesEl.addEventListener("change", function () {
        presetEl.value = "custom";
        updateVisibility();
        calculate();
    });

    [t1El, t2El, t3El, c1El, c2El, emissivityEl].forEach(function (el) {
        el.addEventListener("input", function () {
            presetEl.value = "custom";
            calculate();
        });
    });

    gasEl.addEventListener("change", function () {
        presetEl.value = "custom";
        calculate();
    });

    loweEl.addEventListener("change", function () {
        presetEl.value = "custom";
        updateVisibility();
        calculate();
    });

    formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });

    formEl.addEventListener("reset", function () {
        setTimeout(function () {
            presetEl.value = "4-16-4-air";
            applyPreset("4-16-4-air");
        }, 0);
    });

    applyPreset("4-16-4-air");
})();
