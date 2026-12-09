<?php
$pageTitle = 'Glass STC';
$activeTool = 'glass-stc';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <span class="eyebrow">Tool</span>
    <h1>Glass STC</h1>
    <p>Look up published Sound Transmission Class ratings for tested glazing specimens.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head"><h2>Tested glazing</h2></div>
        <div class="card-body">
            <div class="field">
                <label for="stc-preset">Glazing build-up</label>
                <select id="stc-preset"></select>
            </div>
        </div>
    </div>

    <aside class="card result-card" aria-live="polite">
        <div class="result-main">
            <div class="result-label">Published STC</div>
            <div class="result-value" id="stc-result">—</div>
            <div class="result-sub" id="stc-sub"></div>
        </div>
        <div class="result-body">
            <div class="kv">
                <div class="kv-row"><span class="k">Laboratory test ID</span><span class="v" id="stc-test-id"></span></div>
            </div>
            <p class="note">Ratings apply to the specimens tested by Riverbank Acoustical Laboratories under ASTM E90-83. Use the test report for the specified assembly. <a href="https://saglass.com/wp-content/uploads/2024/02/SAG_Commercial_Product_Brochure.pdf#page=42">Published laboratory results</a> · <a href="https://store.astm.org/e0413-22.html">ASTM E413 rating method</a></p>
        </div>
    </aside>
</div>

<script src="/assets/js/stc.js?v=<?= filemtime(__DIR__ . '/../assets/js/stc.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
