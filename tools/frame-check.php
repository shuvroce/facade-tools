<?php
$pageTitle = 'Frame Check';
$activeTool = 'frame-check';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <h1>Frame Check</h1>
    <p>Compare mullions under uniform wind pressure across equal floor spans.</p>
</section>
<div id="frame-check">
    <section class="card">
        <div class="card-head"><h2>Geometry and wind</h2></div>
        <div class="card-body">
            <div class="fc-grid">
                <div class="field"><label for="fc-type">Support condition</label>
                    <select id="fc-type"><option value="single">Floor-to-floor</option><option value="continuous">Continuous</option></select>
                </div>
                <div class="field" hidden id="fc-count"><label for="fc-spans">Continuous spans</label>
                    <select id="fc-spans"><option>2</option><option>3</option><option>4</option></select>
                </div>
                <div class="field"><label for="fc-height">Floor height (mm)</label><input id="fc-height" type="number" value="3350" step="any" required></div>
                <div class="field"><label for="fc-width">Tributary width (mm)</label><input id="fc-width" type="number" value="1250" step="any" required></div>
                <div class="field"><label for="fc-wind">Unfactored wind (kPa)</label><input id="fc-wind" type="number" value="2.6" step="any" required></div>
            </div>
            <p class="note">Enter the wind pressure magnitude. Strength uses 1.6W and deflection uses 0.7W. Count only spans continuous between moment releases, with the same section and load throughout.</p>
            <div id="fc-summary" class="fc-grid" aria-live="polite"></div>
            <p class="note" id="fc-method"></p>
        </div>
    </section>
    <section class="card" id="fc-results">
        <div class="card-head"><h2>Profile comparison</h2><p id="fc-total" aria-live="polite"></p></div>
        <div class="card-body">
            <div class="fc-grid">
                <div class="field"><label for="fc-kind">Profile type</label><select id="fc-kind"><option value="">All profiles</option><option value="bare">Standard</option><option value="steel">Reinforced</option></select></div>
                <div class="field"><label for="fc-status">Result</label><select id="fc-status"><option value="">All results</option><option>Pass</option><option>Fail</option></select></div>
                <div class="field"><label for="fc-sort">Sort ascending by</label><select id="fc-sort"><option value="weight">Weight</option><option value="depth">Depth</option><option value="strength">Strength D/C</option><option value="deflection">Deflection D/C</option></select></div>
            </div>
            <div class="fc-scroll" tabindex="0">
                <table class="mini-table">
                    <thead><tr>
                        <th>Profile</th><th>Weight<br>kg/m</th><th>Shared moment<br>kN·m</th>
                        <th>Moment capacity<br>φMn (kN·m)</th><th>Strength<br>D/C</th>
                        <th>Total weight<br>kg/m</th><th>Effective Ix<br>mm⁴</th><th>Deflection<br>D/C</th><th>Overall</th>
                    </tr></thead>
                    <tbody id="fc-rows"></tbody>
                </table>
            </div>
            <p class="note">Both demand/capacity ratios must be ≤ 1 before rounding. Reinforced profiles assume full stiffness sharing with effective I<sub>x</sub> = I<sub>a</sub> + 3I<suv>s</suv>. Strength uses the larger of the aluminium and steel ratios. Verify reinforcement attachment and continuity separately.</p>
        </div>
    </section>
</div>
<?php foreach (['frame-profiles', 'frame-check'] as $script): ?>
<script defer src="<?= $appRoot ?>assets/js/<?= $script ?>.js?v=<?= filemtime(__DIR__ . "/../assets/js/$script.js") ?>"></script>
<?php endforeach; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
