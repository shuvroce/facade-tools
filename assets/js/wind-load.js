(function () {
    "use strict";

    const exposure = { A: [7, 365.76, 9.1], B: [9.5, 274.32, 4.57], C: [11.5, 213.36, 4.57] };
    const areas = [5, 10, 20, 30, 40, 46.5];
    const minimum = 0.5;

    function interpolate(area, start, end, first, last) {
        const boundedArea = Math.min(end, Math.max(start, area));
        return first + (last - first) * Math.log(boundedArea / start) / Math.log(end / start);
    }

    function buildingFactors(input) {
        const [alpha, gradient, minimumHeight] = exposure[input.exposure];
        const kh = 2.01 * (Math.min(gradient, Math.max(minimumHeight, input.height)) / gradient) ** (2 / alpha);
        const importance = input.occupancy === "I"
            ? (input.speed > 44 && input.region === "yes" ? 0.77 : 0.87)
            : input.occupancy === "II" ? 1 : 1.15;
        const qh = 0.000613 * kh * input.topography * input.directionality * input.speed ** 2 * importance;
        const least = Math.min(input.length, input.width);
        const tall = input.height > 18.3;
        const edge = tall ? Math.max(0.1 * least, 0.9)
            : Math.max(Math.min(0.1 * least, 0.4 * input.height), 0.04 * least, 0.9);
        return { kh, importance, qh, edge, tall };
    }

    function pressures(area, { qh, tall }, internal) {
        // BNBC Figures 6.2.11(a), 6.2.11(b) and 6.2.17. Areas are in m².
        const roof = tall ? [[-1.4, -0.9], [-2.3, -1.6], [-3.2, -2.3]]
            : [[-1.0, -0.9], [-1.8, -1.1], [-2.8, -1.1]];
        const walls = tall ? [[-0.9, -0.7], [-1.8, -1.0]] : [[-1.1, -0.8], [-1.4, -0.8]];
        const roofEnd = tall ? 46.5 : 9.3;
        // Figure 6.2.17 gives roof suction curves only. Check the inward code minimum as well.
        const roofPositive = tall ? -Infinity : interpolate(area, 0.93, roofEnd, 0.3, 0.2);
        const wallStart = tall ? 1.86 : 0.93;
        const wallScale = tall ? 1 : 0.9;
        const wallPositive = wallScale * interpolate(area, wallStart, 46.5, ...(tall ? [0.9, 0.6] : [1, 0.7]));
        const coefficients = [
            ...roof.map(curve => [roofPositive, interpolate(area, 0.93, roofEnd, ...curve)]),
            ...walls.map(curve => [wallPositive, wallScale * interpolate(area, wallStart, 46.5, ...curve)])
        ];
        return coefficients.map(([positive, negative]) => [
            Math.max(minimum, qh * (positive + internal), qh * (negative + internal)),
            Math.min(-minimum, qh * (negative - internal))
        ]);
    }

    if (typeof module !== "undefined" && module.exports) {
        module.exports = { buildingFactors, pressures };
        return;
    }

    const byId = id => document.getElementById("wind-" + id);
    const form = byId("form");
    const { fmt } = window.T;
    const signed = value => (value >= 0 ? "+" : "−") + fmt(Math.abs(value), 2);
    const cell = (tag, content, attributes = "") => "<" + tag + attributes + ">" + content + "</" + tag + ">";
    const row = contents => cell("tr", contents.join(""));
    const header = value => cell("th", value, ' scope="col"');
    const rowHeader = value => cell("th", value, ' scope="row"');
    const data = value => cell("td", value);

    function table(headings, rows, caption) {
        return '<div role="region" aria-label="' + caption + '" tabindex="0" style="overflow-x:auto;margin-top:16px">' +
            '<table class="mini-table"><caption style="text-align:left;font-weight:600;padding-bottom:6px">' + caption + '</caption><thead>' +
            row(headings.map(header)) + '</thead><tbody>' + rows.join("") + '</tbody></table></div>';
    }

    function diagram(tall) {
        const roof = tall
            ? [[3, 3, 2, 3, 3], [3, 1, 1, 1, 3], [2, 1, 1, 1, 2], [3, 1, 1, 1, 3], [3, 3, 2, 3, 3]]
            : [[3, 2, 3], [2, 1, 2], [3, 2, 3]];
        const grid = (label, rows) => '<table class="mini-table"><caption>' + label + '</caption><tbody>' +
            rows.map(values => row(values.map(data))).join("") + "</tbody></table>";
        return '<div class="form-grid">' + grid("Roof plan", roof) + grid("Wall elevation", [[5, 4, 5]]) +
            '</div><p class="note">Schematic zones. Wall corner strips and roof perimeter strips are one zone width a. ' +
            (tall ? 'Roof corner zones extend 2a along each adjoining edge.' : 'Roof corners extend a along each adjoining edge.') + '</p>';
    }

    function calculate() {
        const fields = form.elements;
        const locationSpeed = fields.location.selectedOptions[0].dataset.speed;
        fields.speed.readOnly = locationSpeed !== undefined;
        if (fields.speed.readOnly) fields.speed.value = locationSpeed;
        const custom = fields.enclosure.value === "custom";
        fields.internal.readOnly = !custom;
        if (!custom) fields.internal.value = fields.enclosure.value;

        const input = Object.fromEntries(new FormData(form));
        const numeric = ["length", "width", "height", "speed", "area", "directionality", "topography", "internal"];
        numeric.forEach(key => { input[key] = fields.namedItem(key).valueAsNumber; });
        const needsRegion = input.occupancy === "I" && input.speed > 44;
        byId("region-field").hidden = !needsRegion;
        const valid = numeric.every(key => Number.isFinite(input[key])) &&
            ["length", "width", "height", "speed", "area", "directionality"].every(key => input[key] > 0) &&
            input.directionality <= 1 && input.topography >= 1 && input.internal >= 0 &&
            Boolean(exposure[input.exposure]) && (!needsRegion || Boolean(input.region));
        const factors = valid ? buildingFactors(input) : null;
        const ready = Boolean(factors && Number.isFinite(factors.qh * (3.2 + input.internal)));
        byId("comparison").hidden = !ready;
        byId("zones").hidden = !ready;
        if (!ready) {
            byId("status").textContent = "Enter valid dimensions, wind speed, effective area and site factors.";
            byId("result").replaceChildren();
            byId("factors").replaceChildren();
            byId("comparison-table").replaceChildren();
            byId("diagrams").replaceChildren();
            return;
        }

        const { qh, tall, kh, importance, edge } = factors;
        byId("status").textContent = "Effective wind area: " + fmt(input.area, 3) + " m² · " +
            (tall ? "Roof-height envelope" : "BNBC Figures 6.2.11(a) and (b)");
        const selected = pressures(input.area, factors, input.internal);
        byId("result").textContent = "Zone 4 " + signed(selected[3][1]) +
            " kPa · Zone 5 " + signed(selected[4][1]) + " kPa";
        const comparison = areas.map(area => ({ area, values: pressures(area, factors, input.internal) }));
        const pressureRows = getValues => comparison.map(({ area, values }) =>
            row([rowHeader(area.toFixed(1)), ...getValues(values).map(value => data(signed(value)))]));
        byId("comparison-table").innerHTML =
            table(["Area (m²)", "Wall +", "Zone 4 −", "Zone 5 −"],
                pressureRows(values => [values[3][0], values[3][1], values[4][1]]), "Wall pressure at roof height (kPa)") +
            table(["Area (m²)", "Zone 1 −", "Zone 2 −", "Zone 3 −"],
                pressureRows(values => values.slice(0, 3).map(pair => pair[1])), "Roof pressure at roof height (kPa)");
        byId("factors").innerHTML = [
            ["Basic wind speed", fmt(input.speed, 2) + " m/s"],
            ["Exposure / occupancy", input.exposure + " / " + input.occupancy],
            ["Importance factor, I", fmt(importance, 2)],
            ["Kd / Kzt / Kh", [input.directionality, input.topography, kh].map(value => fmt(value, 3)).join(" / ")],
            ["Roof velocity pressure, qh", fmt(qh, 3) + " kPa"],
            ["Internal coefficient, GCpi", "±" + fmt(input.internal, 3)],
            ["Internal pressure, qh × GCpi", "±" + fmt(qh * input.internal, 3) + " kPa"],
            ["Zone width, a", fmt(edge, 2) + " m"],
            ["Minimum net design pressure", "±0.50 kPa"]
        ].map(([label, value]) => '<div class="kv-row"><span class="k">' + label +
            '</span><span class="v">' + value + "</span></div>").join("");
        byId("diagrams").innerHTML = diagram(tall);
    }

    form.addEventListener("input", calculate);
    form.addEventListener("submit", event => {
        event.preventDefault();
        calculate();
    });
    form.addEventListener("reset", () => setTimeout(calculate, 0));
    calculate();
})();
