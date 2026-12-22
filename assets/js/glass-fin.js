(function () {
    "use strict";

    const silicone = 140, edge = 73, E = 71700, G = 28700;
    const g2 = 6.1, g3 = 1.8, safety = 1.7;
    const form = document.getElementById("fin-form");
    const field = key => document.getElementById("fin-" + key);
    const fmt = n => n.toFixed(2);

    function calculate({ height: H, width: B, gap, wind, plies, ply, depth: d }) {
        if (![H, B, wind, plies, ply, d].every(v => v > 0 && Number.isFinite(v)) ||
            !Number.isFinite(gap) || gap < 0 || !Number.isSafeInteger(plies)) {
            return { error: "Enter positive values and a whole ply count. The gap may be zero." };
        }
        if (H < B) return { error: "Fin height must be at least the module width (H/B ≥ 1)." };

        // Workbook assumes full composite action across the glass plies.
        const t = plies * ply;
        if (d < t) return { error: "Fin depth must be at least the total glass thickness." };
        const R = H / B;
        const area = H * Math.max(B, H / 3) / 1e6;
        const thickness = B * wind / silicone + gap;
        const depth = 1000 * Math.sqrt(wind * (H / 1000) ** 3 / (4 * edge * t) * (3 / R - 1 / R ** 3));
        const w = wind / 1000 * B;
        const Ix = t * d ** 3 / 12;
        const deflection = 5 * w * H ** 4 / (384 * E * Ix);
        const limit = H < 4100 ? H / 175 : H / 240 + 6.35;
        const Iy = d * t ** 3 / 12;
        const J = d * t ** 3 / 3 * (1 - 0.63 * t / d);
        const critical = g2 / H * Math.sqrt(E * Iy * G * J) *
            (1 - g3 * (d / 2 / H) * Math.sqrt(E * Iy / (G * J))) / 1e6;
        const moment = w * (H / 1000) ** 2 / 8;
        const checks = [
            ["Thickness", thickness, t, "mm"],
            ["Depth", depth, d, "mm"],
            ["Deflection", deflection, limit, "mm"],
            ["Buckling", moment, critical / safety, "kN·m"]
        ];
        if (!checks.every(([, demand, capacity]) => demand > 0 && capacity > 0 &&
            Number.isFinite(capacity) && Number.isFinite(demand / capacity))) {
            return { error: "Check dimensions and pressure. Results are outside the calculation range." };
        }
        return { checks, depth, t, values: [
            ["Effective wind area", area, "m²"], ["Height / width", R],
            ["Line load", w, "N/mm"], ["Major-axis Iₓ", Ix, "mm⁴"],
            ["Minor-axis Iᵧ", Iy, "mm⁴"], ["Torsion constant J", J, "mm⁴"],
            ["Critical moment before reduction", critical, "kN·m"],
            ["Buckling safety factor", safety], ["Slenderness factor g₂", g2],
            ["Slenderness factor g₃", g3], ["Silicone strength", silicone, "kPa"],
            ["Glass edge strength", edge, "MPa"], ["Elastic modulus", E, "MPa"],
            ["Shear modulus", G, "MPa"]
        ] };
    }

    function render() {
        const input = Object.fromEntries(Array.from(form.querySelectorAll("input"),
            el => [el.name, el.valueAsNumber]));
        const { error, checks, depth, t, values } = calculate(input);
        const ok = checks?.every(([, demand, capacity]) => demand < capacity);
        field("status").className = "status " + (error ? "neutral" : ok ? "good" : "bad");
        field("status").textContent = error || (ok ? "OK" : "REVISE");
        field("result").textContent = error ? "—" : fmt(depth);
        field("sub").textContent = error ? "" : fmt(t) + " mm glass × " + fmt(input.depth) + " mm depth";
        field("details").hidden = Boolean(error);
        field("checks").innerHTML = error ? "" :
            '<p class="note">Demand / provided or allowable value · utilization</p>' +
            checks.map(([label, demand, capacity, unit]) => {
                const pass = demand < capacity;
                return `<div class="kv-row"><span class="k">${label}<br>
                    <span class="status ${pass ? "good" : "bad"}">${pass ? "PASS" : "FAIL"}</span></span>
                    <span class="v">${fmt(demand)} / ${fmt(capacity)} ${unit}<br>
                    ${fmt(demand / capacity * 100)}%</span></div>`;
            }).join("");
        field("values").innerHTML = error ? "" : values.map(([label, value, unit = ""]) =>
            `<div class="kv-row"><span class="k">${label}</span><span class="v">${fmt(value)} ${unit}</span></div>`
        ).join("");
    }

    form.addEventListener("input", render);
    form.addEventListener("submit", event => {
        event.preventDefault();
        render();
    });
    form.addEventListener("reset", () => setTimeout(render, 0));
    render();
})();
