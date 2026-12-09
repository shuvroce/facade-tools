<?php
$pageTitle = 'Unit Converter';
$activeTool = 'unit-converter';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <!-- <span class="eyebrow">Tool</span> -->
    <h1>Unit Converter</h1>
    <p>Convert common engineering units used in facade design and fabrication.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Conversion</h2>
        </div>
        <div class="card-body">
            <form id="unit-form" novalidate>
                <div class="form-grid">
                    <div class="field full">
                        <label for="unit-category">Category</label>
                        <select id="unit-category"></select>
                    </div>
                </div>

                <div class="converter-bar" style="margin-top:14px">
                    <div class="field">
                        <label for="unit-from">From</label>
                        <select id="unit-from"></select>
                    </div>
                    <button class="swap-btn" type="button" id="unit-swap" title="Swap units" aria-label="Swap units">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13"/><path d="m14 5 3 3-3 3"/><path d="M20 16H7"/><path d="m10 13-3 3 3 3"/></svg>
                    </button>
                    <div class="field">
                        <label for="unit-to">To</label>
                        <select id="unit-to"></select>
                    </div>
                </div>

                <div class="form-grid" style="margin-top:14px">
                    <div class="field">
                        <label for="unit-input">Value</label>
                        <input id="unit-input" type="number" step="any" value="1">
                    </div>
                    <div class="field">
                        <label for="unit-output">Result</label>
                        <input id="unit-output" type="text" readonly value="—">
                    </div>
                </div>
            </form>
        </div>
    </div>

    <aside class="card result-card">
        <div class="result-main">
            <div class="result-label">Result</div>
            <div class="result-value"><span id="unit-big">—</span><small id="unit-big-label"></small></div>
            <div class="result-sub" id="unit-sub">Select a category and enter a value</div>
        </div>
        <div class="result-body">
            <div class="breakdown">
                <h3>All units</h3>
                <div id="unit-all"></div>
            </div>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/units.js" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
