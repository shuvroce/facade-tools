// AISC 14th ed., Table 3-23. Two equally loaded spans are symmetric at the middle support.
const frameCases = {
    1: { moment: 1 / 8, displacement: 5 / 384, reference: '1' },
    2: { moment: 1 / 8, displacement: 1 / 185, reference: '12 (by symmetry)' },
    3: { moment: 0.100, displacement: 0.0069, reference: '39' },
    4: { moment: 0.107, displacement: 0.0065, reference: '42' }
};

function checkFrame(height, width, wind, spans) {
    const beam = frameCases[spans];
    if (!beam || ![height, width, wind].every(x => Number.isFinite(x) && x > 0)) return null;
    const lineLoad = wind * width / 1000; // kN/m = N/mm
    const limit = height < 4100 ? height / 175 : height / 240 + 6.35;
    const moment = beam.moment * 1.6 * lineLoad * (height / 1000) ** 2;
    const required = beam.displacement * 0.7 * lineLoad * height ** 4 / (70000 * limit);
    if (![moment, required].every(x => Number.isFinite(x) && x > 0)) return null;

    const rows = frameProfiles.flatMap(al => [null, ...al.steel].map(steel => {
        const steelIx = steel ? 3 * steel.ix : 0;
        const ix = al.ix + steelIx;
        function component(material, profile, transformedIx, density) {
            const share = moment * (transformedIx / ix);
            return {
                material, name: profile.name, weight: density * profile.area / 1e6,
                share, capacity: profile.capacity, ratio: share / profile.capacity
            };
        }
        const parts = [component('Aluminium', al, al.ix, 2710)];
        if (steel) parts.push(component('Steel', steel, steelIx, 7850));
        const strength = Math.max(...parts.map(part => part.ratio));
        const deflection = required / ix;
        const weight = parts.reduce((sum, part) => sum + part.weight, 0);
        return {
            parts, steel: steel?.name, depth: parseFloat(al.name.slice(2)),
            weight, ix, strength, deflection,
            status: strength <= 1 && deflection <= 1 ? 'Pass' : 'Fail'
        };
    }));
    return { moment, required, limit, rows };
}

function initFrameCheck() {
    const get = id => document.getElementById('fc-' + id);
    const format = (n, digits) => n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits });
    const badge = (ok, label) => `<span class="status ${ok ? 'good' : 'bad'}">${label}</span>`;
    const ratio = n => badge(n <= 1, format(n, 2) + (n <= 1 ? ' Pass' : ' Fail'));

    function render() {
        const single = get('type').value === 'single';
        get('count').hidden = single;
        const spans = single ? 1 : Number(get('spans').value);
        const height = get('height').valueAsNumber;
        const result = checkFrame(height, get('width').valueAsNumber, get('wind').valueAsNumber, spans);
        get('results').hidden = !result;
        if (!result) {
            get('summary').textContent = 'Enter a positive floor height, tributary width and wind pressure.';
            get('method').textContent = '';
            get('rows').replaceChildren();
            return;
        }

        const { moment, required, limit, rows } = result;
        get('summary').innerHTML = `
            <div>Maximum design moment<strong>${format(moment, 2)} kNm</strong></div>
            <div>Required I<sub>x</sub><strong>${format(Math.ceil(required), 0)} mm⁴</strong></div>
            <div>Allowable deflection<strong>${format(limit, 2)} mm</strong></div>`;
        get('method').textContent = `AISC 14th ed., Table 3-23, case ${frameCases[spans].reference}. Deflection limit ${height < 4100 ? 'L/175' : 'L/240 + 6.35 mm'}. Required Ix rounded up for display.`;

        const passing = rows.filter(row => row.status === 'Pass');
        const best = Math.min(...passing.map(row => row.weight));
        const kind = get('kind').value;
        const status = get('status').value;
        const sort = get('sort').value;
        const visible = rows.filter(row =>
            (!kind || kind === (row.steel ? 'steel' : 'bare')) && (!status || status === row.status)
        ).sort((a, b) => a[sort] - b[sort]);
        get('total').textContent = `${passing.length} passed · ${rows.length - passing.length} failed · Showing ${visible.length} of ${rows.length}`;
        get('rows').innerHTML = visible.map(row => {
            const pass = row.status === 'Pass';
            const lightest = pass && row.weight === best;
            const span = row.parts.length;
            const shared = `
                <td rowspan="${span}">${format(row.weight, 2)}</td>
                <td rowspan="${span}">${format(row.ix, 2)}</td>
                <td rowspan="${span}">${ratio(row.deflection)}</td>
                <td rowspan="${span}">${badge(pass, row.status)}${lightest ? '<small>Lightest passing</small>' : ''}</td>`;
            return row.parts.map((part, index) => `
                <tr class="${lightest ? 'fc-best' : ''}">
                    <td>${part.name}<small class="fc-material">${part.material}</small></td>
                    <td>${format(part.weight, 2)}</td>
                    <td>${format(part.share, 2)}</td>
                    <td>${format(part.capacity, 2)}</td>
                    <td>${ratio(part.ratio)}</td>
                    ${index === 0 ? shared : ''}
                </tr>`).join('');
        }).join('') || '<tr><td colspan="9">No profiles match these filters.</td></tr>';
    }

    document.getElementById('frame-check').addEventListener('input', render);
    render();
}

if (typeof document !== 'undefined') initFrameCheck();
