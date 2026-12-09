<?php
$pageTitle = 'Section Weight';
$activeTool = 'weight';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <!-- <span class="eyebrow">Tool</span> -->
    <h1>Section Weight</h1>
    <p>Calculate cross-section area, mass per metre and total mass for common steel and aluminium sections.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Section and material</h2>
        </div>
        <div class="card-body">
            <form id="weight-form" novalidate>
                <div class="form-grid">
                    <div class="field full">
                        <label for="shape">Section type</label>
                        <select id="shape">
                            <option value="iw">I / W section</option>
                            <option value="rhs">RHS / SHS</option>
                            <option value="chs">CHS / Pipe</option>
                            <option value="angle">Angle</option>
                            <option value="channel">Channel</option>
                            <option value="tee">T Section</option>
                            <option value="flat">Flat Bar / Plate</option>
                            <option value="round-bar">Round Bar</option>
                            <option value="rect-bar">Rectangular Bar</option>
                            <option value="custom">Custom Area</option>
                        </select>
                    </div>
                </div>

                <div id="shape-fields" class="form-grid" style="margin-top:14px"></div>

                <div class="form-grid three" style="margin-top:14px">
                    <div class="field">
                        <label for="material">Material</label>
                        <select id="material">
                            <option value="7850">Steel</option>
                            <option value="7930">Stainless steel</option>
                            <option value="2710">Aluminium</option>
                            <option value="2500">Glass</option>
                            <option value="0">Custom</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="density">Density (kg/m³)</label>
                        <input id="density" type="number" min="1" step="1" value="7850">
                    </div>
                    <div class="field">
                        <label for="length">Length (m)</label>
                        <input id="length" type="number" min="0" step="0.01" value="1">
                    </div>
                    <div class="field">
                        <label for="qty">Quantity</label>
                        <input id="qty" type="number" min="1" step="1" value="1">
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
            <div class="result-label">Total mass</div>
            <div class="result-value"><span id="total-mass">—</span><small>kg</small></div>
            <div class="result-sub" id="mass-sub">Enter section dimensions</div>
        </div>
        <div class="result-body">
            <div class="kv" id="weight-kv"></div>
            <figure id="weight-section" style="margin:16px 0 0;text-align:center" hidden>
                <canvas id="weight-section-drawing" width="400" height="256"
                    style="width:200px;max-width:100%;height:auto;display:block;margin:auto"
                    role="img" aria-labelledby="weight-section-label"></canvas>
                <figcaption class="note" id="weight-section-label"></figcaption>
            </figure>
        </div>
    </aside>
</div>

<script src="<?= $appRoot ?>assets/js/weight.js?v=<?= filemtime(__DIR__ . '/../assets/js/weight.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
