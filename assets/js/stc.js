(function () {
    "use strict";

    const T = window.T;
    const preset = T.$("#stc-preset");
    const specimens = {
        "6-single": ["6 mm monolithic", 31, "RAL-TL85-169"],
        "12-single": ["12 mm monolithic", 36, "RAL-TL85-198"],
        "6-12-6": ["6 / 12 sealed air / 6 mm", 35, "RAL-TL85-298"],
        "4-lam": ["4 / 0.76 / 4 mm laminated", 36, "RAL-TL85-200"],
        "5-lam": ["5 / 0.76 / 5 mm laminated", 35, "RAL-TL85-170"],
        "4-6-lam": ["4 / 1.52 / 6 mm laminated", 39, "RAL-TL85-228"]
    };

    Object.entries(specimens).forEach(([id, [label]]) => preset.add(new Option(label, id)));
    function update() {
        const [label, rating, report] = specimens[preset.value];
        T.setText("stc-result", rating);
        T.setText("stc-sub", label);
        T.setText("stc-test-id", report);
    }

    preset.value = "6-12-6";
    preset.addEventListener("change", update);
    update();
})();
