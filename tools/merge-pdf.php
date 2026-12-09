<?php
$pageTitle = 'Merge PDF';
$activeTool = 'merge-pdf';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <!-- <span class="eyebrow">Tool</span> -->
    <h1>Merge PDF</h1>
    <p>Combine PDF files in the browser. Files are not uploaded to the server.</p>
</section>

<div class="tool-layout wide">
    <div class="card">
        <div class="card-head">
            <h2>PDF files</h2>
            <p>Select two or more PDFs, arrange the order, then merge.</p>
        </div>
        <div class="card-body">
            <div class="file-drop" id="pdf-drop" role="button" tabindex="0">
                <div>
                    <strong>Choose PDF files</strong>
                    <span>or drag and drop them here</span>
                </div>
                <input id="pdf-input" type="file" accept=".pdf,application/pdf" multiple>
            </div>
            <div class="file-list" id="pdf-list"></div>
            <div id="pdf-alert" class="alert hidden"></div>
            <div class="actions">
                <button class="btn" id="pdf-merge" type="button" disabled>Merge and download</button>
                <button class="btn secondary" id="pdf-clear" type="button" disabled>Clear</button>
                <span class="muted" id="pdf-status" style="align-self:center;font-size:12.5px"></span>
            </div>
        </div>
    </div>
</div>

<script src="<?= $appRoot ?>assets/js/lib/pdf-lib.min.js" defer></script>
<script src="<?= $appRoot ?>assets/js/merge-pdf.js" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
