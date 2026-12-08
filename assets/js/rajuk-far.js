(function () {
    "use strict";

    const T = window.T;
    const form = T.$("#far-form");
    const widths = [1.8, 2.5, 3.66, 4.88, 6, 9, 12, 18, 24];
    // Dhaka Metropolitan Building Rules 2025, Table 5, residential A1–A3.
    const roadValues = {
        central: {
            houses: [1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 3.75, 4.25],
            flats: [1.25, 1.75, 2, 2.25, 3.25, 3.5, 4, 4.25, 4.75]
        },
        outer: {
            houses: [1, 1.25, 1.5, 1.75, 2.25, 2.75, 3.25, 3.5, 4],
            flats: [1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 3.75, 4.25]
        },
        other: {
            houses: [1, 1.25, 1.5, 1.75, 2.25, 2.75, 3.25, 3.5, 4],
            flats: [1, 1.25, 1.5, 1.75, 2.3, 2.8, 3.3, 3.5, 4]
        }
    };
    function roadFar(width, values) {
        const index = widths.findLastIndex((threshold) => width >= threshold);
        // Table 5 lists ranges below 4.88 m and point values from 4.88 m.
        if (index < 3 || index === widths.length - 1) return values[index];
        const fraction = (width - widths[index]) / (widths[index + 1] - widths[index]);
        return values[index] + fraction * (values[index + 1] - values[index]);
    }

    function render(result, status, rows = []) {
        T.setText("far-result", result);
        T.setText("far-status", status);
        T.setHTML("far-breakdown", rows.map(([label, value]) =>
            '<div class="kv-row"><span class="k">' + label + '</span><span class="v">' + value + '</span></div>'
        ).join(""));
    }

    function calculate() {
        const areaScale = T.num("far-area-unit");
        const roadScale = T.num("far-road-unit");
        const plot = T.num("far-plot") * areaScale;
        const width = T.num("far-road") * roadScale;
        const areaFar = T.num("far-area");
        const hasWidening = T.val("far-widened") !== "" || T.$("#far-widened").validity.badInput;
        const widened = hasWidening ? T.num("far-widened") * roadScale : width;
        const surrendered = T.num("far-surrender") * areaScale;
        const incentive = T.num("far-incentive");
        const region = T.val("far-region");

        if (![plot, width, areaFar].every((value) => Number.isFinite(value) && value > 0)) {
            render("—", "Enter a positive plot area, existing road width and DAP area FAR.");
            return;
        }
        if (width < (region === "old" ? 1.8 : 2.5)) {
            render("—", "The existing road is below the minimum width for the selected region.");
            return;
        }
        if (hasWidening && (!Number.isFinite(widened) || widened <= width || widened < 6)) {
            render("—", "The proposed road width must exceed the existing width and be at least 6 m.");
            return;
        }
        if (!Number.isFinite(surrendered) || surrendered < 0 || surrendered >= plot ||
            (hasWidening ? surrendered === 0 : surrendered > 0)) {
            render("—", "Enter land surrendered only for a widening proposal. It must be greater than zero and smaller than the plot.");
            return;
        }
        if (!Number.isFinite(incentive) || incentive < 0) {
            render("—", "Enter a non-negative incentive FAR.");
            return;
        }

        const values = roadValues[region === "old" ? "central" : region][T.val("far-use")];
        const road = (roadFar(width, values) + roadFar(widened, values)) / 2;
        const base = Math.min(areaFar, road);
        const maximum = Math.max(areaFar, road);
        // Round the difference for the 0.1 test to absorb floating-point error.
        const automaticMaximum = Number((maximum - base).toFixed(12)) <= 0.1;
        const applied = automaticMaximum ? maximum : Math.min(maximum, base + incentive);
        const netPlot = plot - surrendered;
        const compensation = 3 * surrendered;
        const floor = applied * netPlot + compensation;
        const floorFt = floor / 0.09290304;

        if (!Number.isFinite(floorFt)) {
            render("—", "The inputs are too large to calculate the floor area.");
            return;
        }

        let status = automaticMaximum && maximum > base ? "Maximum FAR applies under Rule 47(12)." : "Standard residential estimate.";
        if (!hasWidening && width >= 2.5 && width < 6) {
            status = "Uses existing width. Confirm whether widening to 6 m is required.";
        }
        render(T.fmt(applied, 4), status, [
            ["Road FAR", T.fmt(road, 4)],
            ["DAP area FAR", T.fmt(areaFar, 4)],
            ["Base FAR", T.fmt(base, 4)],
            ["Standard maximum FAR", T.fmt(maximum, 4)],
            ["Net plot area", T.fmt(netPlot, 2) + " m²"],
            ["Road widening compensation", T.fmt(compensation, 2) + " m²"],
            ["Countable floor area", T.fmt(floor, 2) + " m²"],
            ["Countable floor area", T.fmt(floorFt, 2) + " ft²"]
        ]);
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });
    form.addEventListener("input", function () {
        render("—", "Select Calculate to update the estimate.");
    });
    form.addEventListener("reset", function () {
        setTimeout(calculate, 0);
    });

    calculate();
})();
