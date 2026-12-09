(function () {
    "use strict";

    const T = window.T;
    const form = T.$("#strength-form");
    const status = T.$("#gs-status");
    const configurations = {
        mono: [false], lam: [true], double: [false, false],
        "outer-lam": [true, false], "inner-lam": [false, true], "both-lam": [true, true]
    };
    const paneNames = ["outer", "inner"];
    const limits = { b60: 60, b90: 90, l175: 175 };
    let worker;
    let calculationTimer;

    function show(message, style = "neutral", result = "—", detail = "", rows = "") {
        status.className = "status " + style;
        status.textContent = message;
        T.setText("gs-result", result);
        T.setText("gs-sub", detail);
        T.setHTML("gs-kv", rows);
    }

    function row(label, display) {
        return '<div class="kv-row"><span class="k">' + label +
            '</span><span class="v">' + display + '</span></div>';
    }

    function syncFields() {
        const configuration = configurations[T.val("gs-buildup")];
        const isDouble = configuration.length === 2;
        T.$("#gs-cavity-group").classList.toggle("hidden", !isDouble);
        T.$("#gs-inner-pane").classList.toggle("hidden", !isDouble);
        paneNames.forEach((name, index) => {
            const pane = T.$("#gs-" + name + "-pane");
            T.$$("[data-laminate]", pane).forEach((field) => field.classList.toggle("hidden", !configuration[index]));
        });
        return configuration;
    }

    function readPane(name, laminated) {
        const prefix = "gs-" + name;
        return {
            plies: (laminated ? [1, 2] : [1]).map((index) => ({
                nominal: T.num(prefix + "-" + index + "-thickness"),
                type: T.val(prefix + "-" + index + "-type")
            })),
            interlayer: laminated ? T.num(prefix + "-interlayer") : 0,
            shear: laminated ? T.num(prefix + "-shear") : 0
        };
    }

    function stop() {
        if (worker) worker.terminate();
        worker = null;
    }

    function render(result, input, limit) {
        const { specified, resistance, capped, deflections, sections } = result;
        const available = (limit === "l175" ? input.length : input.width) / limits[limit];
        const strengthPass = specified.probability <= 0.008;
        const deflectionPass = Math.max(...deflections) <= available;
        const ok = strengthPass && deflectionPass;
        const format = (value, unit) => T.fmt(value, 3) + " " + unit;
        const direction = input.panes.length === 2 ? (specified.direction > 0 ? ", inward wind" : ", suction") : "";
        const governing = (input.panes.length === 2 ? ["Outer lite", "Inner lite"][specified.pane] : "Glass lite") +
            (input.panes[specified.pane].plies.length === 2 ? ", ply " + (specified.ply + 1) : "") + direction;
        const rows = row("Design wind pressure (1.6W)", format(1.6 * input.wind, "kPa")) +
            row("Deflection wind pressure (0.7W)", format(0.7 * input.wind, "kPa")) +
            row("Breakage probability at design wind", T.sig(specified.probability, 4)) +
            row("Governing at design wind", governing) +
            row("Resistance check", strengthPass ? "Within 0.008 breakage criterion" : "Exceeds 0.008 breakage criterion") +
            row("Centre deflection limit", format(available, "mm")) +
            row("Deflection check", deflectionPass ? "Within limit" : "Exceeds limit") +
            deflections.map((deflection, i) => {
                const lite = input.panes.length === 2 ? ["Outer lite", "Inner lite"][i] : "Glass lite";
                return row(lite + " centre deflection", format(deflection, "mm")) +
                    row(lite + " thickness for deflection", format(sections[i].deflection, "mm"));
            }).join("");
        show(ok ? "Within wind check limits" : "Exceeds wind check limits", ok ? "good" : "bad",
            (capped ? "≥ " : "") + T.fmt(resistance, 2),
            "ASTM E1300-24 §7.3 · 3 s wind · Four-edge support", rows);
    }

    function calculate() {
        clearTimeout(calculationTimer);
        stop();
        const configuration = syncFields();
        const input = {
            width: T.num("gs-width"), length: T.num("gs-height"), wind: T.num("gs-load"),
            gap: configuration.length === 2 ? T.num("gs-cavity") : 0,
            panes: configuration.map((laminated, index) => readPane(paneNames[index], laminated))
        };
        const positive = (value) => Number.isFinite(value) && value > 0;
        if (!positive(input.width) || !positive(input.length) || !Number.isFinite(input.wind) || input.wind < 0 ||
            (configuration.length === 2 && !positive(input.gap)) ||
            input.panes.some((pane) => pane.plies.length === 2 && (!positive(pane.interlayer) || !positive(pane.shear)))) {
            show("Check the inputs", "neutral", "—", "Enter valid dimensions, wind magnitude and active glazing properties.");
            return;
        }
        if (1.6 * input.wind > 15) {
            show("Outside ASTM scope", "neutral", "—", "The design wind pressure exceeds 15 kPa.");
            return;
        }

        const limit = T.val("gs-limit");
        show("Calculating…");
        try {
            const activeWorker = new Worker(form.dataset.worker);
            worker = activeWorker;
            activeWorker.onmessage = ({ data }) => {
                if (worker !== activeWorker) return;
                stop();
                if (data.error) show("Result unavailable", "neutral", "—", data.error);
                else render(data.result, input, limit);
            };
            activeWorker.onerror = () => {
                if (worker !== activeWorker) return;
                stop();
                show("Result unavailable", "neutral", "—", "The calculation worker could not run.");
            };
            worker.postMessage(input);
        } catch {
            stop();
            show("Result unavailable", "neutral", "—", "The calculation worker could not start.");
        }
    }

    form.addEventListener("input", () => {
        clearTimeout(calculationTimer);
        stop();
        syncFields();
        show("Updating…");
        calculationTimer = setTimeout(calculate, 250);
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        calculate();
    });
    form.addEventListener("reset", () => {
        clearTimeout(calculationTimer);
        stop();
        calculationTimer = setTimeout(calculate, 0);
    });
    calculate();
})();
