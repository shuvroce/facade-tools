<?php
$pageTitle = 'Section Weight';
$activeTool = 'weight';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <span class="eyebrow">Tool</span>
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
                            <option value="ih">I / H section</option>
                            <option value="rhs">RHS / SHS</option>
                            <option value="chs">CHS / pipe</option>
                            <option value="angle-equal">Equal angle</option>
                            <option value="angle-unequal">Unequal angle</option>
                            <option value="channel">Channel</option>
                            <option value="tee">T section</option>
                            <option value="flat">Flat bar / plate</option>
                            <option value="round-bar">Round bar</option>
                            <option value="square-bar">Square bar</option>
                            <option value="custom">Custom area</option>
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
                            <option value="2700">Aluminium</option>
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
                        <input id="length" type="number" min="0" step="0.01" value="6">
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
        </div>
    </aside>
</div>

<script src="/assets/js/weight.js" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
