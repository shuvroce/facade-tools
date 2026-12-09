<?php
$pageTitle = 'SHGC / Visible Light';
$activeTool = 'shgc-vlt';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <!-- <span class="eyebrow">Tool</span> -->
    <h1>SHGC / Visible Light</h1>
    <p>Compare published glazing performance or enter values from a project datasheet.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Glass performance</h2>
        </div>
        <div class="card-body">
            <form id="shgc-form" novalidate>
                <div class="form-grid">
                    <div class="field full">
                        <label for="shgc-preset">Glass make-up</label>
                        <select id="shgc-preset"></select>
                    </div>
                    <div class="field">
                        <label for="shgc-vlt">Visible light transmission (0–1)</label>
                        <input id="shgc-vlt" type="number" min="0" max="1" step="0.01" value="0.78">
                    </div>
                    <div class="field">
                        <label for="shgc-shgc">SHGC (0–1)</label>
                        <input id="shgc-shgc" type="number" min="0" max="1" step="0.01" value="0.70">
                    </div>
                    <div class="field">
                        <label for="shgc-u">U-value (W/m²·K)</label>
                        <input id="shgc-u" type="number" min="0" step="0.1" value="2.8">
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
            <div class="result-label">Solar heat gain coefficient</div>
            <div class="result-value"><span id="shgc-result">—</span></div>
            <div class="result-sub" id="shgc-sub">Select a glass make-up</div>
        </div>
        <div class="result-body">
            <div class="kv" id="shgc-kv"></div>
            <p class="note"><a id="shgc-source" hidden></a></p>
            <p class="note">Presets apply to the named glazing. The calculator uses the supplied SHGC, visible transmittance and U-value to show comparison metrics. Use the same rating basis and assembly scope when comparing products. <a href="https://www.guardianglass.com/us/en/tools-and-resources/resources/performance-value-terms">Shading coefficient and light-to-solar gain definitions</a></p>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/shgc.js?v=<?= filemtime(__DIR__ . '/../assets/js/shgc.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
