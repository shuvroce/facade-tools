(function () {
    "use strict";

    const T = window.T;
    const shapeEl = T.$("#shape");
    const fieldsEl = T.$("#shape-fields");
    const materialEl = T.$("#material");
    const densityEl = T.$("#density");
    const lengthEl = T.$("#length");
    const qtyEl = T.$("#qty");
    const formEl = T.$("#weight-form");
    const sectionEl = T.$("#weight-section");
    const canvas = T.$("#weight-section-drawing");
    const sectionLabel = T.$("#weight-section-label");

    const SHAPES = {
        iw: {
            fields: [
                ["h", "Depth, h", "mm", 200],
                ["b", "Flange width, b", "mm", 100],
                ["tw", "Web thickness, tw", "mm", 5.6],
                ["tf", "Flange thickness, tf", "mm", 8.5]
            ]
        },
        rhs: {
            fields: [
                ["h", "Height, h", "mm", 100],
                ["b", "Width, b", "mm", 50],
                ["t", "Wall thickness, t", "mm", 3]
            ]
        },
        chs: {
            fields: [
                ["d", "Outside diameter, D", "mm", 114.3],
                ["t", "Wall thickness, t", "mm", 4]
            ]
        },
        "angle": {
            fields: [
                ["a", "Long leg, a", "mm", 75],
                ["b", "Short leg, b", "mm", 50],
                ["t", "Thickness, t", "mm", 6]
            ]
        },
        channel: {
            fields: [
                ["h", "Depth, h", "mm", 150],
                ["b", "Flange width, b", "mm", 75],
                ["tw", "Web thickness, tw", "mm", 6],
                ["tf", "Flange thickness, tf", "mm", 9]
            ]
        },
        tee: {
            fields: [
                ["h", "Depth, h", "mm", 100],
                ["b", "Flange width, b", "mm", 100],
                ["tw", "Web thickness, tw", "mm", 8],
                ["tf", "Flange thickness, tf", "mm", 10]
            ]
        },
        flat: {
            fields: [
                ["b", "Width, b", "mm", 100],
                ["t", "Thickness, t", "mm", 10]
            ]
        },
        "round-bar": {
            fields: [
                ["d", "Diameter, d", "mm", 25]
            ]
        },
        "rect-bar": {
            fields: [
                ["a", "Side a", "mm", 50],
                ["b", "Side b", "mm", 25]
            ]
        },
        custom: {
            fields: [
                ["area", "Cross-section area", "mm²", 1000]
            ]
        }
    };

    function fieldHtml(field) {
        const id = field[0];
        return '<div class="field">' +
            '<label for="f-' + id + '">' + field[1] + '</label>' +
            '<input id="f-' + id + '" type="number" min="0" step="0.01" value="' + field[3] + '">' +
            '<small>' + field[2] + '</small>' +
            '</div>';
    }

    function renderShape() {
        const config = SHAPES[shapeEl.value] || SHAPES.iw;
        fieldsEl.innerHTML = config.fields.map(fieldHtml).join("");
        fieldsEl.querySelectorAll("input").forEach(function (input) {
            input.addEventListener("input", calculate);
        });
        calculate();
    }

    function value(id) {
        return T.num("f-" + id);
    }

    function areaMm2() {
        const shape = shapeEl.value;
        if (shape === "custom") return value("area");

        if (shape === "iw") {
            const h = value("h"), b = value("b"), tw = value("tw"), tf = value("tf");
            if (h <= 2 * tf || b <= 0 || tw <= 0 || tf <= 0) return NaN;
            return 2 * b * tf + (h - 2 * tf) * tw;
        }
        if (shape === "rhs") {
            const h = value("h"), b = value("b"), t = value("t");
            if (h <= 2 * t || b <= 2 * t) return NaN;
            return b * h - (b - 2 * t) * (h - 2 * t);
        }
        if (shape === "chs") {
            const d = value("d"), t = value("t");
            if (d <= 2 * t) return NaN;
            return Math.PI / 4 * (d * d - (d - 2 * t) * (d - 2 * t));
        }
        if (shape === "angle") {
            const a = value("a"), b = value("b"), t = value("t");
            if (a <= 0 || b <= 0 || t <= 0) return NaN;
            return (a + b - t) * t;
        }
        if (shape === "channel") {
            const h = value("h"), b = value("b"), tw = value("tw"), tf = value("tf");
            if (h <= 2 * tf || b <= 0 || tw <= 0 || tf <= 0) return NaN;
            return h * tw + 2 * (b - tw) * tf;
        }
        if (shape === "tee") {
            const h = value("h"), b = value("b"), tw = value("tw"), tf = value("tf");
            if (h <= tf || b <= 0 || tw <= 0 || tf <= 0) return NaN;
            return b * tf + (h - tf) * tw;
        }
        if (shape === "flat") {
            const b = value("b"), t = value("t");
            if (b <= 0 || t <= 0) return NaN;
            return b * t;
        }
        if (shape === "round-bar") {
            const d = value("d");
            if (d <= 0) return NaN;
            return Math.PI * d * d / 4;
        }
        if (shape === "rect-bar") {
            const a = value("a"), b = value("b");
            if (a <= 0 || b <= 0) return NaN;
            return a * b;
        }
        return NaN;
    }

    function drawSection(shape) {
        const context = canvas.getContext("2d");
        if (!context) return;
        context.clearRect(0, 0, canvas.width, canvas.height);
        sectionEl.hidden = shape === "custom";
        if (sectionEl.hidden) return;

        const h = value("h"), b = value("b"), a = value("a"), d = value("d");
        const t = value("t"), tw = value("tw"), tf = value("tf");
        const path = new Path2D();
        let width, height;
        switch (shape) {
            case "iw":
            case "channel":
            case "tee": {
                if (tw > b) break;
                width = b;
                height = h;
                const web = shape === "channel" ? 0 : (b - tw) / 2;
                const bottom = shape === "tee" ? h : h - tf;
                path.rect(0, 0, b, tf);
                path.rect(web, tf, tw, bottom - tf);
                if (shape !== "tee") path.rect(0, bottom, b, tf);
                break;
            }
            case "rhs":
                if (!(t > 0)) break;
                width = b;
                height = h;
                path.rect(0, 0, b, h);
                path.rect(t, t, b - 2 * t, h - 2 * t);
                break;
            case "chs":
            case "round-bar":
                if (shape === "chs" && !(t > 0)) break;
                width = height = d;
                path.arc(d / 2, d / 2, d / 2, 0, Math.PI * 2);
                if (shape === "chs") {
                    path.moveTo(d - t, d / 2);
                    path.arc(d / 2, d / 2, d / 2 - t, 0, Math.PI * 2);
                }
                break;
            case "angle":
                if (t > Math.min(a, b)) break;
                width = b;
                height = a;
                path.rect(0, 0, t, a);
                path.rect(t, a - t, b - t, t);
                break;
            case "flat":
            case "rect-bar":
                width = shape === "flat" ? b : a;
                height = shape === "flat" ? t : b;
                path.rect(0, 0, width, height);
                break;
        }
        if (!width || !height) {
            sectionEl.hidden = true;
            return;
        }

        const scale = Math.min((canvas.width - 24) / width, (canvas.height - 24) / height);
        context.save();
        context.translate((canvas.width - width * scale) / 2, (canvas.height - height * scale) / 2);
        context.scale(scale, scale);
        context.fillStyle = getComputedStyle(sectionEl).color;
        context.fill(path, "evenodd");
        context.restore();
        sectionLabel.textContent = shapeEl.selectedOptions[0].textContent + " cross-section";
    }

    function calculate() {
        const area = areaMm2();
        const density = T.num(densityEl);
        const length = T.num(lengthEl);
        const qty = T.num(qtyEl);
        const kv = T.$("#weight-kv");
        const totalEl = T.$("#total-mass");
        const subEl = T.$("#mass-sub");

        if (!Number.isFinite(area) || area <= 0 || !Number.isFinite(density) || density <= 0) {
            totalEl.textContent = "—";
            subEl.textContent = "Check the section dimensions";
            kv.innerHTML = "";
            sectionEl.hidden = true;
            return;
        }

        drawSection(shapeEl.value);
        const massPerM = area * 1e-6 * density;
        const pieceLength = Number.isFinite(length) && length > 0 ? length : 0;
        const quantity = Number.isFinite(qty) && qty > 0 ? qty : 0;
        const massPerPiece = massPerM * pieceLength;
        const totalMass = massPerPiece * quantity;

        totalEl.textContent = T.fmt(totalMass, 2);
        subEl.textContent = quantity ? quantity + " × " + T.fmt(pieceLength, 2) + " m" : "No length/quantity entered";

        kv.innerHTML = [
            ["Area", T.fmt(area, 1) + " mm²"],
            ["Mass per metre", T.fmt(massPerM, 3) + " kg/m"],
            ["Mass per piece", T.fmt(massPerPiece, 2) + " kg"],
            // ["Density", T.fmt(density, 0) + " kg/m³"]
        ].map(function (row) {
            return '<div class="kv-row"><span class="k">' + row[0] + '</span><span class="v">' + row[1] + "</span></div>";
        }).join("");
    }

    shapeEl.addEventListener("change", renderShape);

    materialEl.addEventListener("change", function () {
        const density = materialEl.value;
        if (density !== "0") densityEl.value = density;
        calculate();
    });

    densityEl.addEventListener("input", calculate);
    lengthEl.addEventListener("input", calculate);
    qtyEl.addEventListener("input", calculate);

    formEl.addEventListener("submit", function (event) {
        event.preventDefault();
        calculate();
    });

    formEl.addEventListener("reset", function () {
        setTimeout(function () {
            shapeEl.value = "iw";
            materialEl.value = "7850";
            densityEl.value = "7850";
            lengthEl.value = "1";
            qtyEl.value = "1";
            renderShape();
        }, 0);
    });

    renderShape();
})();
