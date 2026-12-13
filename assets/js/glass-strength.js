(function () {
    "use strict";

    const T = window.T;
    const form = T.$("#strength-form");
    const status = T.$("#gs-status");
    const download = T.$("#gs-download-report");
    const configurations = {
        mono: [false], lam: [true], double: [false, false],
        "outer-lam": [true, false], "inner-lam": [false, true], "both-lam": [true, true]
    };
    const paneNames = ["outer", "inner"];
    const limits = { b60: 60, b90: 90, l175: 175 };
    let worker;
    let calculationTimer;
    let report;
    let exporting = false;

    function show(message, style = "neutral", result = "—", detail = "", rows = "") {
        report = null;
        download.disabled = true;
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

    function render(result, input, limit, capacityError = "") {
        const { specified, resistance, capped, deflections, sections } = result;
        const available = (limit === "l175" ? input.length : input.width) / limits[limit];
        const strengthPass = specified.probability <= 0.008;
        const deflectionPass = Math.max(...deflections) <= available;
        const ok = strengthPass && deflectionPass;
        const format = (value, unit) => T.fmt(value, 3) + " " + unit;
        const direction = input.panes.length === 2 ? (specified.direction > 0 ? ", inward wind" : ", suction") : "";
        const governing = (input.panes.length === 2 ? ["Outer lite", "Inner lite"][specified.pane] : "Glass lite") +
            (input.panes[specified.pane].plies.length === 2 ? ", ply " + (specified.ply + 1) : "") + direction;
        const rows = [
            ["Design wind pressure (1.6W)", format(1.6 * input.wind, "kPa")],
            ["Deflection wind pressure (0.7W)", format(0.7 * input.wind, "kPa")],
            ["Breakage probability at design wind", T.sig(specified.probability, 4)],
            ["Governing at design wind", governing],
            ["Resistance check", strengthPass ? "Within 0.008 breakage criterion" : "Exceeds 0.008 breakage criterion"],
            ["Centre deflection limit", format(available, "mm")],
            ["Deflection check", deflectionPass ? "Within limit (OK)" : "Exceeds limit (Revise)"],
            ...deflections.flatMap((deflection, i) => {
                const lite = input.panes.length === 2 ? ["Outer lite", "Inner lite"][i] : "Glass lite";
                return [[lite + " centre deflection", format(deflection, "mm")],
                    [lite + " thickness for deflection", format(sections[i].deflection, "mm")]];
            })
        ];
        const outcome = ok ? "Preliminary check - passed" : "Preliminary check - failed";
        const hasResistance = Number.isFinite(resistance);
        const resistanceText = hasResistance ? T.fmt(resistance, 2) : "—";
        const detail = hasResistance ? "ASTM E1300-24 §7.3 | 3 s wind | Four-edge support"
            : capacityError || "Refining maximum resistance. The checks below are for the entered wind pressure.";
        show(outcome, ok ? "good" : "bad", (capped ? "≥ " : "") + resistanceText, detail,
            rows.map(([label, value]) => row(label, value)).join(""));
        if (!hasResistance) return;
        report = { input, limit, outcome, ok, rows, resistanceText, capped, date: new Date() };
        download.disabled = exporting;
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
            let checks;
            activeWorker.onmessage = ({ data }) => {
                if (worker !== activeWorker) return;
                if (data.checks) {
                    checks = data.checks;
                    render(checks, input, limit);
                    return;
                }
                stop();
                if (data.error && checks) render(checks, input, limit, data.error);
                else if (data.error) show("Result unavailable", "neutral", "—", data.error);
                else render(data.result, input, limit);
            };
            activeWorker.onerror = () => {
                if (worker !== activeWorker) return;
                stop();
                if (checks) render(checks, input, limit, "Maximum resistance calculation could not finish.");
                else show("Result unavailable", "neutral", "—", "The calculation worker could not run.");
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
        calculationTimer = setTimeout(calculate, 75);
    });
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        calculate();
    });
    form.addEventListener("reset", () => {
        clearTimeout(calculationTimer);
        stop();
        show("Updating…");
        calculationTimer = setTimeout(calculate, 0);
    });
    download.addEventListener("click", async () => {
        if (!report || exporting) return;
        const current = report;
        const details = Object.fromEntries(["project", "panel", "location", "preparer"].map((key) =>
            [key, T.val("gs-report-" + key).trim()]));
        exporting = true;
        download.disabled = true;
        try {
            const blob = await window.createGlassReport(current, details);
            const panel = details.panel.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "");
            if (current === report) T.download(blob, "glass-design-check" + (panel ? "-" + panel : "") + ".pdf");
        } catch {
            T.toast("The report could not be generated. Try again.");
        } finally {
            exporting = false;
            download.disabled = !report;
        }
    });
    calculate();
})();
