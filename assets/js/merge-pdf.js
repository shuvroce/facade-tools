(function () {
    "use strict";

    const T = window.T;
    const dropEl = T.$("#pdf-drop");
    const inputEl = T.$("#pdf-input");
    const listEl = T.$("#pdf-list");
    const mergeEl = T.$("#pdf-merge");
    const clearEl = T.$("#pdf-clear");
    const statusEl = T.$("#pdf-status");
    const alertEl = T.$("#pdf-alert");
    let files = [];
    let busy = false;

    function formatSize(bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    }

    function showAlert(message) {
        alertEl.textContent = message;
        alertEl.classList.remove("hidden");
    }

    function hideAlert() {
        alertEl.classList.add("hidden");
        alertEl.textContent = "";
    }

    function icon(name) {
        const paths = {
            up: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
            down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
            remove: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
        };
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + "</svg>";
    }

    function render() {
        listEl.innerHTML = files.map(function (file, index) {
            return '<div class="file-item">' +
                '<span class="file-index">' + (index + 1) + "</span>" +
                '<span class="file-meta"><strong>' + escapeHtml(file.name) + "</strong><span>" + formatSize(file.size) + "</span></span>" +
                '<span class="file-actions">' +
                '<button class="icon-btn" type="button" data-action="up" data-index="' + index + '" title="Move up" aria-label="Move up">' + icon("up") + "</button>" +
                '<button class="icon-btn" type="button" data-action="down" data-index="' + index + '" title="Move down" aria-label="Move down">' + icon("down") + "</button>" +
                '<button class="icon-btn danger" type="button" data-action="remove" data-index="' + index + '" title="Remove" aria-label="Remove">' + icon("remove") + "</button>" +
                "</span></div>";
        }).join("");

        mergeEl.disabled = busy || files.length === 0;
        clearEl.disabled = busy || files.length === 0;
        mergeEl.textContent = files.length > 1 ? "Merge " + files.length + " PDFs" : "Merge and download";
        statusEl.textContent = files.length ? files.length + " file" + (files.length === 1 ? "" : "s") + " selected" : "";
    }

    function escapeHtml(value) {
        return value.replace(/[&<>"']/g, function (char) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
        });
    }

    function addFiles(fileList) {
        const incoming = Array.from(fileList).filter(function (file) {
            return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
        });
        if (!incoming.length) {
            showAlert("Please select PDF files only.");
            return;
        }
        hideAlert();
        incoming.forEach(function (file) {
            files.push(file);
        });
        render();
    }

    function move(index, offset) {
        const target = index + offset;
        if (target < 0 || target >= files.length) return;
        const item = files.splice(index, 1)[0];
        files.splice(target, 0, item);
        render();
    }

    dropEl.addEventListener("click", function () {
        if (!busy) inputEl.click();
    });

    dropEl.addEventListener("keydown", function (event) {
        if ((event.key === "Enter" || event.key === " ") && !busy) {
            event.preventDefault();
            inputEl.click();
        }
    });

    inputEl.addEventListener("change", function () {
        addFiles(inputEl.files);
        inputEl.value = "";
    });

    ["dragenter", "dragover"].forEach(function (eventName) {
        dropEl.addEventListener(eventName, function (event) {
            event.preventDefault();
            dropEl.classList.add("dragging");
        });
    });

    ["dragleave", "drop"].forEach(function (eventName) {
        dropEl.addEventListener(eventName, function (event) {
            event.preventDefault();
            dropEl.classList.remove("dragging");
        });
    });

    dropEl.addEventListener("drop", function (event) {
        if (!busy) addFiles(event.dataTransfer.files);
    });

    listEl.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-action]");
        if (!button || busy) return;
        const index = parseInt(button.dataset.index, 10);
        const action = button.dataset.action;
        if (action === "up") move(index, -1);
        if (action === "down") move(index, 1);
        if (action === "remove") {
            files.splice(index, 1);
            render();
        }
    });

    clearEl.addEventListener("click", function () {
        if (busy) return;
        files = [];
        hideAlert();
        render();
    });

    mergeEl.addEventListener("click", async function () {
        if (busy || !files.length) return;
        if (!window.PDFLib || !window.PDFLib.PDFDocument) {
            showAlert("The PDF library did not load. Check the assets folder.");
            return;
        }

        busy = true;
        hideAlert();
        render();
        let message = "";

        try {
            const merged = await PDFLib.PDFDocument.create();
            for (let index = 0; index < files.length; index++) {
                statusEl.textContent = "Reading " + (index + 1) + " of " + files.length + "…";
                const bytes = await files[index].arrayBuffer();
                const pdf = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false });
                const pages = await merged.copyPages(pdf, pdf.getPageIndices());
                pages.forEach(function (page) { merged.addPage(page); });
            }

            statusEl.textContent = "Saving merged PDF…";
            const mergedBytes = await merged.save();
            const blob = new Blob([mergedBytes], { type: "application/pdf" });
            const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
            T.download(blob, "merged-" + stamp + ".pdf");
            message = "Downloaded merged PDF.";
            T.toast("Merged PDF downloaded");
        } catch (error) {
            showAlert("Could not merge these files. Password-protected or damaged PDFs are not supported.");
            statusEl.textContent = "";
        } finally {
            busy = false;
            render();
            if (message) statusEl.textContent = message;
        }
    });

    render();
})();
