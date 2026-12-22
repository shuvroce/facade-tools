<?php
$pageTitle = 'Glass Fin';
$activeTool = 'glass-fin';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <h1>Glass Fin</h1>
    <p>Check a simply supported, fully tempered glass fin under uniform wind load.</p>
</section>
<div class="tool-layout">
    <div class="card">
        <div class="card-head"><h2>Fin geometry and wind load</h2></div>
        <div class="card-body">
            <form id="fin-form" novalidate>
                <div class="form-grid">
                    <?php foreach ([
                        ['height', 'Fin height (mm)', 8000],
                        ['width', 'Module width (mm)', 1200],
                        ['gap', 'Face glass gap (mm)', 8],
                        ['wind', 'Wind pressure (kPa)', '4.00'],
                        ['plies', 'Number of plies', 3],
                        ['ply', 'Individual ply thickness (mm)', 15],
                        ['depth', 'Fin depth (mm)', 300],
                    ] as [$key, $label, $value]): ?>
                        <div class="field">
                            <label for="fin-<?= $key ?>"><?= $label ?></label>
                            <input id="fin-<?= $key ?>" name="<?= $key ?>" type="number" required
                                min="<?= $key === 'plies' ? 1 : 0 ?>" step="<?= $key === 'plies' ? 1 : 'any' ?>" value="<?= $value ?>">
                        </div>
                    <?php endforeach; ?>
                </div>
                <p class="note">All four checks use the entered pressure directly. Glass thickness excludes interlayers.</p>
                <div class="actions">
                    <button class="btn" type="submit">Calculate</button>
                    <button class="btn secondary" type="reset">Reset</button>
                </div>
            </form>
        </div>
    </div>
    <aside class="card result-card" aria-live="polite">
        <div class="result-main">
            <div class="result-label">Required fin depth</div>
            <div class="result-value"><span id="fin-result">—</span><small>mm</small></div>
            <div class="result-sub" id="fin-sub"></div>
        </div>
        <div class="result-body">
            <div id="fin-status" class="status neutral">Awaiting input</div>
            <div id="fin-checks"></div>
            <p class="note"><strong>Preliminary check.</strong> The AS 1288-2006 workbook method assumes full composite action and fixed minor-axis end rotation. This can overestimate laminated fin buckling resistance. Verify interlayer stiffness and end restraints before design use.</p>
            <details id="fin-details">
                <summary class="report-details">Calculation details</summary>
                <div id="fin-values"></div>
            </details>
        </div>
    </aside>
</div>
<script src="<?= $appRoot ?>assets/js/glass-fin.js?v=<?= filemtime(__DIR__ . '/../assets/js/glass-fin.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
