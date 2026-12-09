<?php
$pageTitle = 'RAJUK FAR';
$activeTool = 'rajuk-far';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <h1>RAJUK FAR</h1>
    <p>Estimate the floor area ratio and countable floor area for houses and apartments (A1–A3).</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head"><h2>Plot and road details</h2></div>
        <div class="card-body">
            <p class="note">The demo uses a 4-katha apartment plot with a 25 ft road and a DAP area FAR of 4.10.</p>
            <form id="far-form" novalidate>
                <div class="form-grid">
                    <div class="field">
                        <label for="far-region">Table 5 region</label>
                        <select id="far-region">
                            <option value="central">Central Dhaka, Purbachal or Jhilmil</option>
                            <option value="old">Old Dhaka (eligible high-density area)</option>
                            <option value="outer">Outer urban areas</option>
                            <option value="other">Other areas</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="far-use">Residential occupancy</label>
                        <select id="far-use">
                            <option value="houses">A1 / A2 · One- or two-family house</option>
                            <option value="flats" selected>A3 · Flats and apartments</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="far-plot">Plot area before road surrender</label>
                        <input id="far-plot" type="number" min="0" step="any" value="4" required aria-describedby="far-plot-help">
                        <small id="far-plot-help">Exclude privately owned road area.</small>
                    </div>
                    <div class="field">
                        <label for="far-area-unit">Plot and surrender area unit</label>
                        <select id="far-area-unit">
                            <option value="66.8901888">Katha (720 ft²)</option>
                            <option value="1">Square metres</option>
                            <option value="0.09290304">Square feet</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="far-road">Existing road width</label>
                        <input id="far-road" type="number" min="0" step="any" value="25" required aria-describedby="far-road-help">
                        <small id="far-road-help">Use the widest adjoining road if several serve the plot.</small>
                    </div>
                    <div class="field">
                        <label for="far-road-unit">Road width unit</label>
                        <select id="far-road-unit">
                            <option value="1">Metres</option>
                            <option value="0.3048" selected>Feet</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="far-widened">Proposed road width (optional)</label>
                        <input id="far-widened" type="number" min="0" step="any" aria-describedby="far-widened-help">
                        <small id="far-widened-help">Use the applicable widening proposal in the road width unit above.</small>
                    </div>
                    <div class="field">
                        <label for="far-surrender">Land surrendered for widening</label>
                        <input id="far-surrender" type="number" min="0" step="any" value="0" aria-describedby="far-surrender-help">
                        <small id="far-surrender-help">Enter the area eligible for Rule 48 compensation.</small>
                    </div>
                    <div class="field">
                        <label for="far-area">DAP area FAR</label>
                        <input id="far-area" type="number" min="0" step="any" value="4.10" required aria-describedby="far-area-help">
                        <small id="far-area-help">Use the value for the plot’s density block in the applicable DAP.</small>
                    </div>
                    <div class="field">
                        <label for="far-incentive">Applicable incentive FAR</label>
                        <input id="far-incentive" type="number" min="0" step="any" value="0">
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
        <div role="status">
            <div class="result-main">
                <div class="result-label">Estimated FAR</div>
                <div class="result-value" id="far-result">—</div>
                <div class="result-sub" id="far-status"></div>
            </div>
            <div class="result-body">
                <div class="kv" id="far-breakdown"></div>
            </div>
        </div>
        <div class="result-body">
            <p class="note">For standard residential plots. Confirm the applicable road widening, density block and incentives with RAJUK. Special development provisions and Rule 49 floor-area exclusions require a separate review.</p>
            <p class="note">Sources. <a href="https://rajuk.portal.gov.bd/pages/static-pages/6922e0df933eb65569e28f3e">RAJUK rules and DAP gazettes</a> · <a href="https://ddaml.com/gazettes/dhaka-imarat-bidhimala-2025/">Dhaka Metropolitan Building Rules 2025, Rules 47–49 and Table 5</a></p>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/rajuk-far.js?v=<?= filemtime(__DIR__ . '/../assets/js/rajuk-far.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
