<?php
$pageTitle = 'Thermal Movement';
$activeTool = 'thermal-movement';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <!-- <span class="eyebrow">Tool</span> -->
    <h1>Thermal Movement</h1>
    <p>Calculate expansion or contraction for aluminium, glass and steel components.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Material and temperature</h2>
        </div>
        <div class="card-body">
            <form id="thermal-form" novalidate>
                <div class="form-grid">
                    <div class="field">
                        <label for="thermal-material">Material</label>
                        <select id="thermal-material">
                            <option value="0.0000231">Aluminium</option>
                            <option value="0.000009">Glass</option>
                            <option value="0.000012">Steel</option>
                            <option value="0.000016">Stainless steel</option>
                            <option value="0">Custom</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="thermal-alpha">Coefficient, α (1/K)</label>
                        <input id="thermal-alpha" type="number" step="0.0000001" value="0.0000231">
                    </div>
                    <div class="field">
                        <label for="thermal-length">Length (m)</label>
                        <input id="thermal-length" type="number" min="0" step="0.01" value="1">
                    </div>
                    <div class="field">
                        <label for="thermal-dt">Temperature change, ΔT (K)</label>
                        <input id="thermal-dt" type="number" step="0.1" value="30">
                    </div>
                </div>
                <div class="actions">
                    <button class="btn" type="submit">Calculate</button>
                    <button class="btn secondary" type="reset">Reset</button>
                </div>
            </form>
        </div>
    </div>

    <aside class="card result-card">
        <div class="result-main">
            <div class="result-label">Movement</div>
            <div class="result-value"><span id="thermal-result">—</span><small>mm</small></div>
            <div class="result-sub" id="thermal-sub">Enter length and temperature change</div>
        </div>
        <div class="result-body">
            <div class="kv" id="thermal-kv"></div>
            <p class="note" style="margin-top:14px">ΔT is the difference between installation temperature and service temperature.</p>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/thermal.js" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
