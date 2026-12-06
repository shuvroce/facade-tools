(function () {
    "use strict";

    const T = window.T;
    const materialEl = T.$("#thermal-material");
    const alphaEl = T.$("#thermal-alpha");
    const lengthEl = T.$("#thermal-length");
    const dtEl = T.$("#thermal-dt");
    const formEl = T.$("#thermal-form");

    function calculate() {
        const alpha = T.num(alphaEl);
        const length = T.num(lengthEl);
        const dt = T.num(dtEl);
        const resultEl = T.$("#thermal-result");
        const subEl = T.$("#thermal-sub");
        const kv = T.$("#thermal-kv");

        if (!Number.isFinite(alpha) || alpha <= 0 || !Number.isFinite(length) || length < 0 || !Number.isFinite(dt)) {
            resultEl.textContent = "—";
            subEl.textContent = "Check the inputs";
            kv.innerHTML = "";
            return;
        }

        const movement = alpha * length * 1000 * dt;
        const microstrain = alpha * dt * 1e6;

        resultEl.textContent = T.fmt(movement, 3);
        subEl.textContent = T.fmt(length, 2) + " m at ΔT " + T.fmt(dt, 1) + " K";

        kv.innerHTML = [
            ["Coefficient, α", T.fmt(alpha * 1e6, 3) + " × 10⁻⁶ /K"],
            ["Strain", T.fmt(microstrain, 1) + " µε"],
            ["Movement per metre", T.fmt(alpha * 1000 * dt, 3) + " mm/m"]
        ].map(function (row) {
            return '<div class="kv-row"><span class="k">' + row[0] + '</span><span class="v">' + row[1] + "</span></div>";
        }).join("");
    }

    materialEl.addEventListener("change", function () {
        const value = materialEl.value;
        if (value !== "0") alphaEl.value = value;
        calculate();
    });

    alphaEl.addEventListener("input", calculate);
    lengthEl.addEventListener("input", calculate);
    dtEl.addEventListener("input", calculate);

    formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });

    formEl.addEventListener("reset", function () {
        setTimeout(function () {
            materialEl.value = "0.0000231";
            alphaEl.value = "0.0000231";
            lengthEl.value = "1";
            dtEl.value = "30";
            calculate();
        }, 0);
    });

    calculate();
})();
