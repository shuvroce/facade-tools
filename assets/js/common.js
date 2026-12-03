(function () {
    "use strict";

    const T = {
        $(selector, root) {
            return (root || document).querySelector(selector);
        },
        $$(selector, root) {
            return Array.from((root || document).querySelectorAll(selector));
        },
        num(id) {
            const el = typeof id === "string" ? document.getElementById(id) : id;
            if (!el) return NaN;
            const value = parseFloat(String(el.value).replace(",", "."));
            return Number.isFinite(value) ? value : NaN;
        },
        val(id) {
            const el = typeof id === "string" ? document.getElementById(id) : id;
            return el ? el.value : "";
        },
        fmt(value, digits) {
            if (!Number.isFinite(value)) return "—";
            const d = digits === undefined ? 4 : digits;
            const abs = Math.abs(value);
            if (abs !== 0 && (abs >= 1e7 || abs < 1e-4)) {
                return value.toExponential(Math.min(d, 6)).replace("e+", "e");
            }
            let out = value.toFixed(d);
            if (out.indexOf(".") !== -1) {
                out = out.replace(/0+$/, "").replace(/\.$/, "");
            }
            return out === "-0" ? "0" : out;
        },
        sig(value, digits) {
            if (!Number.isFinite(value)) return "—";
            if (value === 0) return "0";
            const d = digits === undefined ? 6 : digits;
            const abs = Math.abs(value);
            if (abs >= 1e7 || abs < 1e-4) return value.toExponential(Math.max(0, d - 1));
            return String(Number(value.toPrecision(d)));
        },
        setText(id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        },
        setHTML(id, html) {
            const el = document.getElementById(id);
            if (el) el.innerHTML = html;
        },
        show(el) {
            if (typeof el === "string") el = document.getElementById(el);
            if (el) el.classList.remove("hidden");
        },
        hide(el) {
            if (typeof el === "string") el = document.getElementById(el);
            if (el) el.classList.add("hidden");
        },
        download(blob, name) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
        },
        toast(message) {
            let el = document.getElementById("toast");
            if (!el) {
                el = document.createElement("div");
                el.id = "toast";
                el.className = "toast";
                document.body.appendChild(el);
            }
            el.textContent = message;
            el.classList.add("show");
            clearTimeout(el._timer);
            el._timer = setTimeout(function () { el.classList.remove("show"); }, 2200);
        },
        clamp(value, min, max) {
            return Math.min(max, Math.max(min, value));
        },
        degToRad(value) {
            return value * Math.PI / 180;
        }
    };

    const themeButton = document.getElementById("theme-toggle");

    function currentTheme() {
        return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }

    function updateThemeButton() {
        if (!themeButton) return;
        const isDark = currentTheme() === "dark";
        themeButton.setAttribute("aria-pressed", String(isDark));
        themeButton.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
        themeButton.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    }

    if (themeButton) {
        updateThemeButton();
        themeButton.addEventListener("click", function () {
            const next = currentTheme() === "dark" ? "light" : "dark";
            document.documentElement.setAttribute("data-theme", next);
            try {
                localStorage.setItem("arman-theme", next);
            } catch (error) {}
            updateThemeButton();
        });
    }

    window.T = T;
})();
