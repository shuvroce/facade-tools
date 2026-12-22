<?php
$pageTitle = 'Glass Strength';
$activeTool = 'glass-strength';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <h1>Glass Check</h1>
    <p>Check rectangular glazing under short-duration wind gusts with simple supports on all four edges.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head"><h2>Panel and wind load</h2></div>
        <div class="card-body">
            <form id="strength-form" data-worker="<?= $appRoot ?>assets/js/astm-glass-worker.js?v=<?= filemtime(__DIR__ . '/../assets/js/astm-glass-worker.js') ?>" novalidate>
                <div class="form-grid">
                    <div class="field">
                        <label for="gs-height">Length, l (mm)</label>
                        <input id="gs-height" type="number" min="1" step="any" value="1500">
                    </div>
                    <div class="field">
                        <label for="gs-width">Width, b (mm)</label>
                        <input id="gs-width" type="number" min="1" step="any" value="1000">
                    </div>
                    <div class="field">
                        <label for="gs-load">Unfactored wind pressure, W (kPa)</label>
                        <input id="gs-load" type="number" min="0" step="any" value="1.0" aria-describedby="gs-load-help">
                    </div>
                    <div class="field">
                        <label for="gs-limit">Deflection limit</label>
                        <select id="gs-limit">
                            <option value="b60" selected>B/60</option>
                            <option value="b90">B/90</option>
                            <option value="l175">L/175</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="gs-buildup">Glass buildup</label>
                        <select id="gs-buildup">
                            <option value="mono">Single glazing</option>
                            <option value="lam">Laminated glazing (LGU)</option>
                            <option value="double">Double glazing (DGU)</option>
                            <option value="outer-lam">LDGU - laminated outer pane</option>
                            <option value="inner-lam">LDGU - laminated inner pane</option>
                            <option value="both-lam">LDGU - both panes laminated</option>
                        </select>
                    </div>
                </div>
                <p class="note" id="gs-load-help">Enter the BNBC components-and-cladding unfactored wind pressure. The check uses 1.6W for strength and 0.7W for deflection. For double glazing, it checks both inward pressure and suction.</p>
                <div class="field hidden" id="gs-cavity-group">
                    <label for="gs-cavity">Sealed cavity width (gap) (mm)</label>
                    <input id="gs-cavity" type="number" min="0" step="any" value="16">
                </div>

                <?php foreach (['outer' => 'Outer pane', 'inner' => 'Inner pane'] as $pane => $title): ?>
                    <section id="gs-<?= $pane ?>-pane" class="<?= $pane === 'inner' ? 'hidden' : '' ?>">
                        <h3><?= $title ?></h3>
                        <div class="form-grid">
                            <?php for ($ply = 1; $ply <= 2; $ply++): ?>
                                <?php $prefix = "gs-$pane-$ply"; ?>
                                <div class="field<?= $ply === 2 ? ' hidden' : '' ?>" <?= $ply === 2 ? 'data-laminate' : '' ?>>
                                    <label for="<?= $prefix ?>-thickness">Ply <?= $ply ?> nominal thickness (mm)</label>
                                    <select id="<?= $prefix ?>-thickness">
                                        <?php $defaultThickness = $pane === 'outer' && $ply === 1 ? '12' : '6'; ?>
                                        <?php foreach (['2', '2.5', '2.7', '3', '4', '5', '6', '8', '10', '12', '16', '19', '22', '25'] as $nominal): ?>
                                            <option value="<?= $nominal ?>" <?= $nominal === $defaultThickness ? 'selected' : '' ?>><?= $nominal ?></option>
                                        <?php endforeach; ?>
                                    </select>
                                </div>
                                <div class="field<?= $ply === 2 ? ' hidden' : '' ?>" <?= $ply === 2 ? 'data-laminate' : '' ?>>
                                    <label for="<?= $prefix ?>-type">Ply <?= $ply ?> glass type</label>
                                    <select id="<?= $prefix ?>-type">
                                        <option value="ft">Fully tempered</option>
                                        <option value="hs">Heat-strengthened</option>
                                        <option value="an">Annealed</option>
                                    </select>
                                </div>
                            <?php endfor; ?>
                            <div class="field hidden" data-laminate>
                                <label for="gs-<?= $pane ?>-interlayer">Interlayer thickness (mm)</label>
                                <input id="gs-<?= $pane ?>-interlayer" type="number" min="0" step="any" value="0.76">
                            </div>
                            <div class="field hidden" data-laminate>
                                <label for="gs-<?= $pane ?>-shear">Interlayer shear modulus (MPa)</label>
                                <input id="gs-<?= $pane ?>-shear" type="number" min="0" step="any" value="0.36" aria-describedby="gs-<?= $pane ?>-shear-help">
                                <small id="gs-<?= $pane ?>-shear-help">Defaults to the PVB example in ASTM Appendix X9. Use the product’s published shear modulus at 50 °C and 3 seconds for project checks.</small>
                            </div>
                        </div>
                    </section>
                <?php endforeach; ?>
                <div class="actions">
                    <button class="btn" type="submit">Calculate</button>
                    <button class="btn secondary" type="reset">Reset</button>
                </div>
            </form>
        </div>
    </div>

    <aside class="card result-card" aria-live="polite">
        <div class="result-main">
            <div class="result-label">Estimated load resistance</div>
            <div class="result-value"><span id="gs-result">—</span><small>kPa</small></div>
            <div class="result-sub" id="gs-sub"></div>
        </div>
        <div class="result-body">
            <div id="gs-status" class="status neutral">Awaiting input</div>
            <div id="gs-kv"></div>
            <p class="note">This is a <strong>preliminary wind-only check</strong> for rectangular, four-edge-supported glazing. The resistance check uses the ASTM allowance for omitting cavity temperature and atmospheric pressure changes. Verify supported-edge stiffness and glass retention separately. The final design must be checked by a professional engineer.</p>
            <p class="note"><a href="https://store.astm.org/standards/e1300">ASTM E1300-24 §7.3, Annex A2 and Appendix X9</a></p>
            <details>
                <summary class="report-details">Report details</summary>
                <div class="form-grid" id="gs-report-details">
                    <?php foreach (['project' => 'Project name', 'panel' => 'Panel reference', 'location' => 'Location', 'preparer' => 'Prepared by'] as $key => $label): ?>
                        <div class="field">
                            <label for="gs-report-<?= $key ?>"><?= $label ?></label>
                            <input id="gs-report-<?= $key ?>" type="text" maxlength="100">
                        </div>
                    <?php endforeach; ?>
                </div>
            </details>
            <div class="actions" style="justify-content: flex-end">
                <button class="btn secondary" type="button" id="gs-download-report" disabled>Download Report</button>
            </div>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/lib/pdf-lib.min.js" defer></script>
<script src="<?= $appRoot ?>assets/js/glass-report.js?v=<?= filemtime(__DIR__ . '/../assets/js/glass-report.js') ?>"
    data-logo="<?= base64_encode(file_get_contents(__DIR__ . '/../assets/img/logo.png') ?: '') ?>" defer></script>
<script src="<?= $appRoot ?>assets/js/glass-strength.js?v=<?= filemtime(__DIR__ . '/../assets/js/glass-strength.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
