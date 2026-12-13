<?php
$pageTitle = 'Wind Load';
$activeTool = 'wind-load';
require __DIR__ . '/../includes/header.php';

// BNBC 2020 Part 6, Chapter 2, Table 6.2.8. Values are in m/s.
$locations = [
    'Angarpota' => 47.8, 'Bagerhat' => 77.5, 'Bandarban' => 62.5, 'Barguna' => 80.0,
    'Barisal' => 78.7, 'Bhola' => 69.5, 'Bogra' => 61.9, 'Brahmanbaria' => 56.7,
    'Chandpur' => 50.6, 'Chapai Nawabganj' => 41.4, 'Chittagong' => 80.0, 'Chuadanga' => 61.9,
    'Comilla' => 61.4, 'Cox’s Bazar' => 80.0, 'Dahagram' => 47.8, 'Dhaka' => 65.7,
    'Dinajpur' => 41.4, 'Faridpur' => 63.1, 'Feni' => 64.1, 'Gaibandha' => 65.6,
    'Gazipur' => 66.5, 'Gopalganj' => 74.5, 'Habiganj' => 54.2, 'Hatiya' => 80.0,
    'Ishurdi' => 69.5, 'Jamalpur' => 56.7, 'Jessore' => 64.1, 'Jhalakati' => 80.0,
    'Jhenaidah' => 65.0, 'Joypurhat' => 56.7, 'Khagrachhari' => 56.7, 'Khulna' => 73.3,
    'Kishoreganj' => 64.7, 'Kurigram' => 65.6, 'Kushtia' => 66.9, 'Kutubdia' => 80.0,
    'Lakshmipur' => 51.2, 'Lalmonirhat' => 63.7, 'Madaripur' => 68.1, 'Magura' => 65.0,
    'Maheshkhali' => 80.0, 'Manikganj' => 58.2, 'Meherpur' => 58.2, 'Moulvibazar' => 53.0,
    'Munshiganj' => 57.1, 'Mymensingh' => 67.4, 'Naogaon' => 55.2, 'Narail' => 68.6,
    'Narayanganj' => 61.1, 'Narsinghdi' => 59.7, 'Natore' => 61.9, 'Netrokona' => 65.6,
    'Nilphamari' => 44.7, 'Noakhali' => 57.1, 'Pabna' => 63.1, 'Panchagarh' => 41.4,
    'Patuakhali' => 80.0, 'Pirojpur' => 80.0, 'Rajbari' => 59.1, 'Rajshahi' => 49.2,
    'Rangamati' => 56.7, 'Rangpur' => 65.3, 'Sandwip' => 80.0, 'Satkhira' => 57.6,
    'Shariatpur' => 61.9, 'Sherpur' => 62.5, 'Sirajganj' => 50.6, 'Srimangal' => 50.6,
    'St. Martin’s Island' => 80.0, 'Sunamganj' => 61.1, 'Sylhet' => 61.1,
    'Tangail' => 50.6, 'Teknaf' => 80.0, 'Thakurgaon' => 41.4,
];
$demoLocation = 'Dhaka';
$fields = [
    'length' => ['Building length (m)', '40', 0],
    'width' => ['Building width (m)', '25', 0],
    'height' => ['Roof height (m)', '30', 0],
    'speed' => ['Basic wind speed (m/s)', $locations[$demoLocation], 0],
    'area' => ['Effective wind area (m²)', '5', 0],
    'directionality' => ['Directionality factor, Kd', '0.85', 0],
    'topography' => ['Topographic factor, Kzt', '1.0', 1],
];
$fieldNotes = [
    'speed' => 'Location speeds are from BNBC 2020 Table 6.2.8. Use Custom wind speed for other sites.',
    'area' => 'Effective wind area per BNBC 2020 §2.1.3 is the span length multiplied by effective width that not less than one-third the span length. i.e., A = max(hb , h²/3).',
    'directionality' => 'Directionality factor from BNBC 2020 Table 6.2.12. Enter 1.0 when no directionality reduction applies.',
    'topography' => 'Use 1.0 where topographic speed-up does not apply. For qualifying hills, ridges or escarpments, calculate Kzt per BNBC 2020 §2.4.7.',
];
?>
<section class="page-head">
    <h1>Wind Load</h1>
    <p>BNBC 2020 Method 2 for components and cladding on rectangular buildings with single-level flat roofs.</p>
</section>
<div class="tool-layout">
    <section class="card">
        <div class="card-head"><h2>Building and wind inputs</h2></div>
        <div class="card-body">
            <form id="wind-form" novalidate>
                <div class="form-grid">
                    <?php foreach ($fields as $name => [$label, $value, $minimum]): ?>
                        <?php if ($name === 'speed'): ?>
                            <div class="field">
                                <label for="wind-location">Location</label>
                                <select id="wind-location" name="location">
                                    <?php foreach ($locations as $location => $speed): ?>
                                        <option data-speed="<?= number_format($speed, 1, '.', '') ?>"<?= $location === $demoLocation ? ' selected' : '' ?>><?= htmlspecialchars($location, ENT_QUOTES, 'UTF-8') ?></option>
                                    <?php endforeach; ?>
                                    <option value="custom">Custom wind speed</option>
                                </select>
                            </div>
                        <?php endif; ?>
                        <div class="field">
                            <label for="wind-<?= $name ?>"><?= $label ?></label>
                            <input id="wind-<?= $name ?>" name="<?= $name ?>" type="number" step="any" min="<?= $minimum ?>" value="<?= $value ?>" required<?= $name === 'speed' ? ' readonly' : '' ?><?php if (isset($fieldNotes[$name])): ?> aria-describedby="wind-<?= $name ?>-note"<?php endif; ?>>
                            <?php if (isset($fieldNotes[$name])): ?>
                                <small id="wind-<?= $name ?>-note"><?= $fieldNotes[$name] ?></small>
                            <?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                    <div class="field">
                        <label for="wind-exposure">Exposure</label>
                        <select id="wind-exposure" name="exposure">
                            <option value="A" selected>A - Urban, suburban or wooded terrain</option>
                            <option value="B">B - Open terrain</option>
                            <option value="C">C - Flat, unobstructed terrain or water</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="wind-occupancy">Occupancy category</label>
                        <select id="wind-occupancy" name="occupancy" aria-describedby="wind-occupancy-note">
                            <option>I</option><option selected>II</option><option>III</option><option>IV</option>
                        </select>
                        <small id="wind-occupancy-note">Use BNBC 2020 Table 6.1.1 to classify the building. I is low hazard, II is typical, III is substantial hazard, and IV is essential facilities.</small>
                    </div>
                    <div id="wind-region-field" hidden><div class="field">
                        <label for="wind-region">Cyclone-prone region</label>
                        <select id="wind-region" name="region">
                            <option value="">Select region</option>
                            <option value="yes">Yes</option><option value="no">No</option>
                        </select>
                    </div></div>
                    <div class="field">
                        <label for="wind-enclosure">Internal pressure preset</label>
                        <select id="wind-enclosure" name="enclosure">
                            <option value="0.18">Enclosed ±0.18</option>
                            <option value="0.55">Partially enclosed ±0.55</option>
                            <option value="custom">Custom magnitude</option>
                        </select>
                    </div>
                    <div class="field">
                        <label for="wind-internal">Internal pressure coefficient, |GCpi|</label>
                        <input id="wind-internal" name="internal" type="number" step="any" min="0" value="0.18" required readonly>
                    </div>
                </div>
                <div class="actions">
                    <button class="btn" type="submit">Calculate</button>
                    <button class="btn secondary" type="reset">Reset</button>
                </div>
            </form>
        </div>
    </section>
    <aside class="card result-card">
        <div class="result-main">
            <h2 class="result-label" style="margin:0 0 12px">Wall pressure</h2>
            <div class="form-grid">
                <div>
                    <div class="result-label">Zone 4</div>
                    <div class="result-value"><span id="wind-zone-4">—</span><small>kPa</small></div>
                </div>
                <div>
                    <div class="result-label">Zone 5</div>
                    <div class="result-value"><span id="wind-zone-5">—</span><small>kPa</small></div>
                </div>
            </div>
            <p class="result-sub" id="wind-status" role="status" style="margin-bottom:0">Enter building and wind inputs.</p>
        </div>
        <div class="result-body">
            <div id="wind-comparison" hidden>
                <section>
                    <!-- <h3>General</h3> -->
                    <div class="kv" id="wind-factors"></div>
                </section>
                <section style="margin-top:16px">
                    <!-- <h3>Components &amp; Cladding (C&amp;C)</h3> -->
                    <div id="wind-comparison-table"></div>
                </section>
            </div>
            <p class="note">Scope covers enclosed and partially enclosed buildings. Open buildings, stepped or sloped roofs, overhangs and parapet effects are outside this calculator’s scope.</p>
        </div>
    </aside>
</div>
<script src="<?= $appRoot ?>assets/js/wind-load.js?v=<?= filemtime(__DIR__ . '/../assets/js/wind-load.js') ?>" defer></script>
<?php require __DIR__ . '/../includes/footer.php'; ?>
