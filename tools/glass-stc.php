<?php
$pageTitle = 'Glass STC';
$activeTool = 'glass-stc';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <!-- <span class="eyebrow">Tool</span> -->
    <h1>Glass STC</h1>
    <p>Indicative Sound Transmission Class for common glass and glazing build-ups.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Glazing build-up</h2>
        </div>
        <div class="card-body">
            <form id="stc-form" novalidate>
                <div class="form-grid">
                    <div class="field">
                        <label for="stc-type">Configuration</label>
                        <select id="stc-type">
                            <option value="single">Single monolithic (SGU)</option>
                            <option value="laminated">Laminated (LGU)</option>
                            <option value="double" selected>Double glazed (DGU)</option>
                            <option value="laminated-double">Laminated Double glazed (LDGU)</option>
                            <option value="triple">Triple glazed (TGU)</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="stc-preset">Preset</label>
                        <select id="stc-preset">
                            <option value="custom">Custom</option>
                            <option value="6-single">6 mm single</option>
                            <option value="10-single">10 mm single</option>
                            <option value="6.38-laminated">6 / 0.38 / 6 laminated</option>
                            <option value="6-12-6" selected>6 / 12 / 6 DGU</option>
                            <option value="6-16-6">6 / 16 / 6 DGU</option>
                            <option value="6.38-12-6">(6/0.38/6) / 12 / 6 LDGU</option>
                            <option value="8-12-8">8 / 12 / 8 DGU</option>
                            <option value="6-12-6-12-6">6 / 12 / 6 / 12 / 6 TGU</option>
                            <option value="6-16-6-16-6">6 / 16 / 6 / 16 / 6 TGU</option>
                        </select>
                    </div>
                </div>
                <div id="stc-fields" class="form-grid" style="margin-top:14px"></div>
                <div class="actions">
                    <button class="btn" type="submit">Calculate</button>
                    <button class="btn secondary" type="reset">Reset</button>
                </div>
            </form>
        </div>
    </div>

    <aside class="card result-card">
        <div class="result-main">
            <div class="result-label">Estimated STC</div>
            <div class="result-value"><span id="stc-result">—</span></div>
            <div class="result-sub" id="stc-sub">Enter the glazing build-up</div>
        </div>
        <div class="result-body">
            <div class="kv" id="stc-kv"></div>
            <p class="note" style="margin-top:14px"><strong>Approximate STC value</strong> from surface mass and glazing corrections. Lab-tested values govern.</p>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/stc.js?v=<?= filemtime(__DIR__ . '/../assets/js/stc.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
