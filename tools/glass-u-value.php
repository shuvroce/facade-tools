<?php
$pageTitle = 'Glass U-Value';
$activeTool = 'glass-u-value';
require __DIR__ . '/../includes/header.php';
?>
<section class="page-head">
    <span class="eyebrow">Tool</span>
    <h1>Glass U-Value</h1>
    <p>Centre-of-glass thermal transmittance for double and triple glazing using EN 673.</p>
</section>

<div class="tool-layout">
    <div class="card">
        <div class="card-head">
            <h2>Glazing build-up</h2>
        </div>
        <div class="card-body">
            <form id="u-form" novalidate>
                <div class="form-grid">
                    <div class="field full">
                        <label for="u-preset">Preset</label>
                        <select id="u-preset">
                            <option value="custom">Custom</option>
                            <option value="4-16-4-air" selected>4 / 16 / 4 air</option>
                            <option value="4-16-4-argon-lowe">4 / 16 / 4 argon low-E</option>
                            <option value="6-12-6-air">6 / 12 / 6 air</option>
                            <option value="6-16-6-argon-lowe">6 / 16 / 6 argon low-E</option>
                            <option value="6-12-6-12-6-argon-lowe">6 / 12 / 6 / 12 / 6 argon low-E</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="u-panes">Panes</label>
                        <select id="u-panes">
                            <option value="2">Double glazed</option>
                            <option value="3">Triple glazed</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="u-gas">Gas</label>
                        <select id="u-gas">
                            <option value="air">Air</option>
                            <option value="argon">Argon</option>
                            <option value="krypton">Krypton</option>
                            <option value="xenon">Xenon</option>
                        </select>
                    </div>
                </div>

                <div class="form-grid three" style="margin-top:14px">
                    <div class="field">
                        <label for="u-t1">Outer glass (mm)</label>
                        <input id="u-t1" type="number" min="1" step="0.1" value="4">
                    </div>
                    <div class="field">
                        <label for="u-t2">Inner glass (mm)</label>
                        <input id="u-t2" type="number" min="1" step="0.1" value="4">
                    </div>
                    <div class="field" id="u-t3-field">
                        <label for="u-t3">Middle glass (mm)</label>
                        <input id="u-t3" type="number" min="1" step="0.1" value="4">
                    </div>
                </div>

                <div class="form-grid" style="margin-top:14px">
                    <div class="field">
                        <label for="u-c1">Cavity 1 (mm)</label>
                        <input id="u-c1" type="number" min="1" step="0.5" value="16">
                    </div>
                    <div class="field" id="u-c2-field">
                        <label for="u-c2">Cavity 2 (mm)</label>
                        <input id="u-c2" type="number" min="1" step="0.5" value="12">
                    </div>
                </div>

                <div class="form-grid" style="margin-top:14px">
                    <div class="field">
                        <label class="check-field" for="u-lowe">
                            <input id="u-lowe" type="checkbox">
                            <span>Low-E coating on inner cavity face</span>
                        </label>
                    </div>
                    <div class="field">
                        <label for="u-emissivity">Corrected emissivity</label>
                        <input id="u-emissivity" type="number" min="0.01" max="0.95" step="0.01" value="0.05">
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
            <div class="result-label">Centre-of-glass U-value</div>
            <div class="result-value"><span id="u-result">—</span><small>W/m²·K</small></div>
            <div class="result-sub" id="u-sub">Enter the glazing build-up</div>
        </div>
        <div class="result-body">
            <div class="kv" id="u-kv"></div>
            <div class="breakdown">
                <h3>Cavities</h3>
                <div id="u-cavities"></div>
            </div>
            <p class="note" style="margin-top:14px">EN 673 centre-of-glass value. Frame, spacer and edge effects are excluded.</p>
        </div>
    </aside>
</div>

<script src="/assets/js/glass-u.js" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
