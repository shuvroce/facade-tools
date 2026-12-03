(function () {
    "use strict";

    const T = window.T;
    const categoryEl = T.$("#unit-category");
    const fromEl = T.$("#unit-from");
    const toEl = T.$("#unit-to");
    const inputEl = T.$("#unit-input");
    const outputEl = T.$("#unit-output");
    const bigEl = T.$("#unit-big");
    const bigLabelEl = T.$("#unit-big-label");
    const subEl = T.$("#unit-sub");
    const allEl = T.$("#unit-all");

    const CATEGORIES = {
        length: {
            label: "Length",
            units: [
                ["m", "Metre (m)", 1],
                ["mm", "Millimetre (mm)", 0.001],
                ["cm", "Centimetre (cm)", 0.01],
                ["km", "Kilometre (km)", 1000],
                ["in", "Inch (in)", 0.0254],
                ["ft", "Foot (ft)", 0.3048],
                ["yd", "Yard (yd)", 0.9144]
            ]
        },
        area: {
            label: "Area",
            units: [
                ["m2", "Square metre (m²)", 1],
                ["mm2", "Square millimetre (mm²)", 0.000001],
                ["cm2", "Square centimetre (cm²)", 0.0001],
                ["in2", "Square inch (in²)", 0.00064516],
                ["ft2", "Square foot (ft²)", 0.09290304]
            ]
        },
        volume: {
            label: "Volume",
            units: [
                ["m3", "Cubic metre (m³)", 1],
                ["l", "Litre (L)", 0.001],
                ["cm3", "Cubic centimetre (cm³)", 0.000001],
                ["in3", "Cubic inch (in³)", 0.000016387064],
                ["ft3", "Cubic foot (ft³)", 0.028316846592]
            ]
        },
        mass: {
            label: "Mass",
            units: [
                ["kg", "Kilogram (kg)", 1],
                ["g", "Gram (g)", 0.001],
                ["t", "Tonne (t)", 1000],
                ["lb", "Pound (lb)", 0.45359237],
                ["oz", "Ounce (oz)", 0.028349523125]
            ]
        },
        force: {
            label: "Force",
            units: [
                ["n", "Newton (N)", 1],
                ["kn", "Kilonewton (kN)", 1000],
                ["kgf", "Kilogram-force (kgf)", 9.80665],
                ["lbf", "Pound-force (lbf)", 4.4482216153],
                ["kip", "Kip", 4448.2216153]
            ]
        },
        pressure: {
            label: "Pressure / stress",
            units: [
                ["pa", "Pascal (Pa)", 1],
                ["kpa", "Kilopascal (kPa)", 1000],
                ["mpa", "Megapascal (MPa)", 1000000],
                ["gpa", "Gigapascal (GPa)", 1000000000],
                ["bar", "Bar", 100000],
                ["psi", "Pound per square inch (psi)", 6894.757293],
                ["ksi", "Kilopound per square inch (ksi)", 6894757.293],
                ["psf", "Pound per square foot (psf)", 47.880259],
                ["ksf", "Kilopound per square foot (ksf)", 47880.259]
            ]
        },
        moment: {
            label: "Moment",
            units: [
                ["nm", "Newton metre (N·m)", 1],
                ["knm", "Kilonewton metre (kN·m)", 1000],
                ["lbfft", "Pound-force foot (lbf·ft)", 1.3558179483],
                ["lbfin", "Pound-force inch (lbf·in)", 0.1129848290]
            ]
        },
        line: {
            label: "Line load",
            units: [
                ["nm", "Newton per metre (N/m)", 1],
                ["nmm", "Newton per millimetre (N/mm)", 1000],
                ["knm", "Kilonewton per metre (kN/m)", 1000],
                ["lbft", "Pound per foot (lb/ft)", 14.59390294]
            ]
        },
        density: {
            label: "Density",
            units: [
                ["kgm3", "Kilogram per cubic metre (kg/m³)", 1],
                ["gcm3", "Gram per cubic centimetre (g/cm³)", 1000],
                ["lbft3", "Pound per cubic foot (lb/ft³)", 16.01846337]
            ]
        },
        temperature: {
            label: "Temperature",
            units: [
                ["c", "Celsius (°C)", null],
                ["f", "Fahrenheit (°F)", null],
                ["k", "Kelvin (K)", null]
            ]
        },
        uvalue: {
            label: "U-value",
            units: [
                ["wm2k", "Watt per square metre kelvin (W/m²·K)", 1],
                ["btu", "Btu per hour square foot °F", 5.678263341]
            ]
        },
        rvalue: {
            label: "Thermal resistance",
            units: [
                ["m2kw", "Square metre kelvin per watt (m²·K/W)", 1],
                ["hftf", "Hour square foot °F per Btu", 0.1761101838]
            ]
        },
        speed: {
            label: "Speed",
            units: [
                ["ms", "Metre per second (m/s)", 1],
                ["kmh", "Kilometre per hour (km/h)", 0.2777777778],
                ["mph", "Mile per hour (mph)", 0.44704],
                ["fts", "Foot per second (ft/s)", 0.3048]
            ]
        }
    };

    const DEFAULT_PAIRS = {
        length: ["m", "ft"],
        area: ["m2", "ft2"],
        volume: ["m3", "l"],
        mass: ["kg", "lb"],
        force: ["n", "kn"],
        pressure: ["kpa", "psi"],
        moment: ["knm", "lbfft"],
        line: ["knm", "lbft"],
        density: ["kgm3", "lbft3"],
        temperature: ["c", "f"],
        uvalue: ["wm2k", "btu"],
        rvalue: ["m2kw", "hftf"],
        speed: ["ms", "kmh"]
    };

    function unitMap(category) {
        const map = {};
        CATEGORIES[category].units.forEach(function (unit) {
            map[unit[0]] = unit;
        });
        return map;
    }

    function toBase(category, unit, value) {
        if (category === "temperature") {
            if (unit === "c") return value;
            if (unit === "f") return (value - 32) * 5 / 9;
            return value - 273.15;
        }
        return value * unitMap(category)[unit][2];
    }

    function fromBase(category, unit, value) {
        if (category === "temperature") {
            if (unit === "c") return value;
            if (unit === "f") return value * 9 / 5 + 32;
            return value + 273.15;
        }
        return value / unitMap(category)[unit][2];
    }

    function fillCategory() {
        categoryEl.innerHTML = Object.keys(CATEGORIES).map(function (key) {
            return '<option value="' + key + '">' + CATEGORIES[key].label + "</option>";
        }).join("");
    }

    function fillUnits(category) {
        const units = CATEGORIES[category].units;
        const options = units.map(function (unit) {
            return '<option value="' + unit[0] + '">' + unit[1] + "</option>";
        }).join("");
        fromEl.innerHTML = options;
        toEl.innerHTML = options;
        const pair = DEFAULT_PAIRS[category] || [units[0][0], units[1] ? units[1][0] : units[0][0]];
        fromEl.value = pair[0];
        toEl.value = pair[1];
    }

    function calculate() {
        const category = categoryEl.value;
        const from = fromEl.value;
        const to = toEl.value;
        const value = T.num(inputEl);
        const units = CATEGORIES[category].units;

        if (!Number.isFinite(value)) {
            outputEl.value = "—";
            bigEl.textContent = "—";
            bigLabelEl.textContent = "";
            subEl.textContent = "Enter a valid number";
            allEl.innerHTML = "";
            return;
        }

        const result = fromBase(category, to, toBase(category, from, value));
        const text = T.sig(result, 8);
        outputEl.value = text + " " + to;
        bigEl.textContent = text;
        bigLabelEl.textContent = to;
        subEl.textContent = T.sig(value, 8) + " " + from + " = " + text + " " + to;

        allEl.innerHTML = '<table class="mini-table"><thead><tr><th>Unit</th><th>Value</th></tr></thead><tbody>' +
            units.map(function (unit) {
                const converted = fromBase(category, unit[0], toBase(category, from, value));
                return "<tr><td>" + unit[1] + "</td><td>" + T.sig(converted, 8) + "</td></tr>";
            }).join("") + "</tbody></table>";
    }

    categoryEl.addEventListener("change", function () {
        fillUnits(categoryEl.value);
        calculate();
    });

    fromEl.addEventListener("change", calculate);
    toEl.addEventListener("change", calculate);
    inputEl.addEventListener("input", calculate);

    T.$("#unit-swap").addEventListener("click", function () {
        const from = fromEl.value;
        fromEl.value = toEl.value;
        toEl.value = from;
        calculate();
    });

    fillCategory();
    fillUnits(categoryEl.value);
    calculate();
})();
