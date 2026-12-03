<?php
$pageTitle = 'Glass Strength';
$activeTool = 'glass-strength';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <span class="eyebrow">Tool</span>
    <h1>Glass Strength</h1>
    <p>Preliminary stress and deflection check for rectangular monolithic glass simply supported on four sides.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Panel and load</h2>
        </div>
        <div class="card-body">
            <form id="strength-form" novalidate>
                <div class="form-grid">
                    <div class="field">
                        <label for="gs-width">Width (mm)</label>
                        <input id="gs-width" type="number" min="1" step="1" value="1000">
                    </div>
                    <div class="field">
                        <label for="gs-height">Height (mm)</label>
                        <input id="gs-height" type="number" min="1" step="1" value="1500">
                    </div>
                    <div class="field">
                        <label for="gs-thickness">Glass thickness (mm)</label>
                        <input id="gs-thickness" type="number" min="1" step="0.1" value="12">
                    </div>
                    <div class="field">
                        <label for="gs-type">Glass type</label>
                        <select id="gs-type">
                            <option value="an">Annealed</option>
                            <option value="hs">Heat-strengthened</option>
                            <option value="ft">Fully tempered</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="gs-load">Design load (kPa)</label>
                        <input id="gs-load" type="number" min="0" step="0.05" value="1.0">
                    </div>
                    <div class="field">
                        <label for="gs-duration">Load duration</label>
                        <select id="gs-duration">
                            <option value="short">Short duration (wind)</option>
                            <option value="long">Long duration</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="gs-limit">Deflection limit</label>
                        <select id="gs-limit">
                            <option value="175">L / 175</option>
                            <option value="250">L / 250</option>
                            <option value="360">L / 360</option>
                        </select>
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
            <div class="result-label">Maximum utilisation</div>
            <div class="result-value"><span id="gs-result">—</span><small>%</small></div>
            <div class="result-sub" id="gs-sub">Enter panel dimensions and load</div>
        </div>
        <div class="result-body">
            <div id="gs-status" class="status neutral">Awaiting input</div>
            <div class="kv" id="gs-kv" style="margin-top:12px"></div>
            <p class="note" style="margin-top:14px"><strong>Preliminary only.</strong> Linear plate theory, four-side simple support, monolithic glass. Not an ASTM E1300 design and not a substitute for engineering verification.</p>
        </div>
    </aside>
</div>

<script src="/assets/js/glass-strength.js" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>

