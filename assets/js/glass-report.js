(function () {
    "use strict";

    const paneTypes = { an: "Annealed (AN)", hs: "Heat-strengthened (HS)", ft: "Fully tempered (FT)" };
    const limits = { b60: "b/60", b90: "b/90", l175: "l/175" };

    window.createGlassReport = async function (report, details) {
        const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
        const pdf = await PDFDocument.create();
        const font = await pdf.embedFont(StandardFonts.Helvetica);
        const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
        const { input } = report;
        pdf.setTitle("Glass Design Check");
        pdf.setAuthor("Arman Engineering Ltd.");
        pdf.setCreationDate(report.date);

        const navy = rgb(0.09, 0.17, 0.27);
        const muted = rgb(0.29, 0.35, 0.42);
        const rule = rgb(0.85, 0.88, 0.91);
        const width = 595.28;
        const height = 841.89;
        const left = 42;
        const right = width - left;
        let logo;
        try {
            const response = await fetch("../assets/img/logo.png");
            if (response.ok) logo = await pdf.embedPng(await response.arrayBuffer());
        } catch {
            // The text brand also works if the image is unavailable.
        }

        let page;
        let y;
        function text(value, x, baseline, size, typeface = font, color = navy) {
            page.drawText(value, { x, y: baseline, size, font: typeface, color });
        }

        async function valueText(value, x, baseline) {
            try {
                const widthAtTen = font.widthOfTextAtSize(value, 10);
                text(value, x, baseline, 10 * Math.min(1, 296 / widthAtTen));
            } catch (error) {
                // Standard PDF fonts cover Latin text. Use system font shaping for other scripts.
                if (!/cannot encode/i.test(error.message)) throw error;
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");
                canvas.width = 900;
                canvas.height = 60;
                ctx.font = "30px sans-serif";
                ctx.fillStyle = "#172b45";
                ctx.fillText(value, 0, 37, 900);
                const bitmap = await pdf.embedPng(canvas.toDataURL("image/png"));
                page.drawImage(bitmap, { x, y: baseline - 8, width: 300, height: 20 });
            }
        }

        function newPage() {
            page = pdf.addPage([width, height]);
            if (logo) {
                const scale = Math.min(100 / logo.width, 30 / logo.height);
                page.drawImage(logo, { x: left, y: height - 66, width: logo.width * scale, height: logo.height * scale });
            } else {
                text("ARMAN ENGINEERING LTD.", left, height - 55, 11, bold);
            }
            text("ASTM E1300-24  /  WIND CHECK", right - 169, height - 55, 10, bold, muted);
            page.drawLine({ start: { x: left, y: height - 76 }, end: { x: right, y: height - 76 }, thickness: 1, color: rule });
            y = height - 104;
        }

        async function section(title, rows) {
            if (y < 108) newPage();
            text(title, left, y, 12, bold);
            y -= 20;
            for (const [label, value] of rows) {
                if (y < 65) {
                    newPage();
                    text(title + " (continued)", left, y, 12, bold);
                    y -= 20;
                }
                const lines = [];
                let line = "";
                for (const word of value.match(/\S+/gu) || []) {
                    const candidate = line ? line + " " + word : word;
                    let size;
                    try {
                        size = font.widthOfTextAtSize(candidate, 10);
                    } catch {
                        size = [...candidate].length * 10;
                    }
                    if (size > 296 && line) {
                        lines.push(line);
                        line = word;
                    } else line = candidate;
                }
                if (line) lines.push(line);
                if (y - lines.length * 14 < 52) {
                    newPage();
                    text(title + " (continued)", left, y, 12, bold);
                    y -= 20;
                }
                text(label, left + 5, y, 9, font, muted);
                for (const part of lines) {
                    await valueText(part, left + 207, y);
                    y -= 13;
                }
                page.drawLine({ start: { x: left, y: y + 6 }, end: { x: right, y: y + 6 }, thickness: 0.4, color: rule });
                y -= 2;
            }
            y -= 11;
        }

        newPage();
        text("Glass Design Check", left, y, 24, bold);
        y -= 31;
        const accent = report.ok ? rgb(0.08, 0.40, 0.28) : rgb(0.64, 0.18, 0.17);
        text(report.outcome, left, y, 13, bold, accent);
        y -= 29;

        const fmt = window.T.fmt;
        const isDouble = input.panes.length === 2;
        const glazing = input.panes.flatMap(({ plies, interlayer, shear }, index) => {
            const lite = isDouble ? ["Outer lite", "Inner lite"][index] : "Glass lite";
            const rows = plies.map(({ nominal, type }, ply) => [
                lite + " - ply " + (ply + 1), fmt(nominal, 2) + " mm nominal, " + paneTypes[type]
            ]);
            if (plies.length > 1) rows.push([
                lite + " - interlayer", fmt(interlayer, 3) + " mm, " + fmt(shear, 4) + " MPa at 50 °C and 3 s"
            ]);
            return rows;
        });
        const project = [
            ["Project", details.project], ["Panel reference", details.panel],
            ["Location", details.location], ["Prepared by", details.preparer]
        ].filter(([, value]) => value);
        project.push(["Calculation date", report.date.toLocaleDateString("en-GB")]);

        await section("Project details", project);
        await section("Design inputs", [
            ["Panel width (b) x length (l)", fmt(input.width, 3) + " x " + fmt(input.length, 3) + " mm"],
            ["Support and duration", "Four continuously supported edges, 3 s wind"],
            ["BNBC net wind pressure (W)", fmt(input.wind, 3) + " kPa"],
            ["Selected centre deflection limit", limits[report.limit]],
            ...glazing,
            ...(isDouble ? [["Sealed cavity width", fmt(input.gap, 3) + " mm"]] : [])
        ]);
        await section("Calculation results", [
            ["Estimated load resistance", (report.capped ? "At least " : "") + report.resistanceText + " kPa"],
            ...report.rows
        ]);
        await section("Method and scope", [
            ["Calculation basis", "ASTM E1300-24 §7.3, Annex A2 and Appendix X9"],
            ["Scope", "Uniform wind on rectangular simply supported glazing. Check supported-edge stiffness and glass retention separately."],
            ...(isDouble ? [["Insulating glass", "Both wind directions checked. ASTM resistance allowance applied for omitted cavity climate loads."]] : [])
        ]);

        const pages = pdf.getPages();
        pages.forEach((sheet, index) => {
            page = sheet;
            text("Arman Engineering Ltd.  /  Façade Tools", left, 31, 8, font, muted);
            text("Page " + (index + 1) + " of " + pages.length, right - 48, 31, 8, font, muted);
        });
        return new Blob([await pdf.save()], { type: "application/pdf" });
    };
})();
