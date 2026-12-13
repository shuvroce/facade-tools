// ASTM E1300-24 Annex A2 plate response. Dimensions in mm, stress in MPa.
"use strict";

const glassModulus = 71700;
const poissonRatio = 0.22;
const compression = { an: 0, hs: 24, ft: 69 };
const nominalThickness = {
    2: 1.8, 2.5: 2.16, 2.7: 2.59, 3: 2.92, 4: 3.78, 5: 4.57,
    6: 5.56, 8: 7.42, 10: 9.02, 12: 11.91, 16: 15.09, 19: 18.26,
    22: 21.44, 25: 24.61
};

function effectiveThickness(first, second, interlayer, shear, span) {
    const separation = (first + second) / 2 + interlayer;
    const firstOffset = separation * second / (first + second);
    const secondOffset = separation * first / (first + second);
    const inertia = first * firstOffset ** 2 + second * secondOffset ** 2;
    const coupling = 1 / (1 + 9.6 * glassModulus * inertia * interlayer /
        (shear * separation ** 2 * span ** 2));
    const cube = first ** 3 + second ** 3 + 12 * coupling * inertia;
    return {
        deflection: Math.cbrt(cube),
        stress: [
            Math.sqrt(cube / (first + 2 * coupling * firstOffset)),
            Math.sqrt(cube / (second + 2 * coupling * secondOffset))
        ]
    };
}

function legendre(x, degree) {
    const values = [1, x];
    const derivatives = [0, 1];
    for (let i = 2; i <= degree; i++) {
        values[i] = ((2 * i - 1) * x * values[i - 1] - (i - 1) * values[i - 2]) / i;
        derivatives[i] = derivatives[i - 2] + (2 * i - 1) * values[i - 1];
    }
    return { values, derivatives };
}

function quadrature(count) {
    return Array.from({ length: count }, (_, index) => {
        let x = Math.cos(Math.PI * (index + 0.75) / (count + 0.5));
        for (let step = 0; step < 8; step++) {
            const { values, derivatives } = legendre(x, count);
            x -= values[count] / derivatives[count];
        }
        const slope = legendre(x, count).derivatives[count];
        return { x, weight: 1 / ((1 - x * x) * slope ** 2) };
    });
}

function dot(a, b) {
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
    return sum;
}

function factor(matrix) {
    const lower = matrix.map((row) => new Float64Array(row.length));
    for (let i = 0; i < lower.length; i++) {
        for (let j = 0; j <= i; j++) {
            let value = matrix[i][j];
            for (let k = 0; k < j; k++) value -= lower[i][k] * lower[j][k];
            lower[i][j] = i === j ? Math.sqrt(value) : value / lower[j][j];
        }
    }
    return lower;
}

function substitute(lower, rhs) {
    const result = rhs.slice();
    for (let i = 0; i < result.length; i++) {
        for (let j = 0; j < i; j++) result[i] -= lower[i][j] * result[j];
        result[i] /= lower[i][i];
    }
    for (let i = result.length - 1; i >= 0; i--) {
        for (let j = i + 1; j < result.length; j++) result[i] -= lower[j][i] * result[j];
        result[i] /= lower[i][i];
    }
    return result;
}

// Symmetric Ritz basis. Sine modes fix transverse displacement at each edge.
// In-plane polynomial modes leave the edges free to slip. Solve the in-plane
// equilibrium exactly within its basis at each transverse iteration.
function plateModel(width, length, order) {
    const points = [];
    const modes = [];
    for (let i = 0; i < order; i++) {
        for (let j = 0; j < order; j++) {
            const a = (2 * i + 1) * Math.PI / width;
            const b = (2 * j + 1) * Math.PI / length;
            modes.push({ a, b, centre: (-1) ** (i + j), mean: 4 / (a * b * width * length) });
        }
    }
    const bending = modes.map(({ a, b }) => (a * a + b * b) ** 2 / 48);
    const membrane = [];
    const polynomialOrder = 2 * order + 1;
    for (let i = 0; i < polynomialOrder; i++) {
        for (let j = 0; j < polynomialOrder; j++) {
            membrane.push([2 * i + 1, 2 * j, true], [2 * j, 2 * i + 1, false]);
        }
    }
    const degree = 2 * polynomialOrder;
    const gauss = quadrature(6 * order + 4).map(point => ({
        ...point, ...legendre(point.x, degree)
    }));
    const halfShear = (1 - poissonRatio) / 2;
    // Integrate the separable products in one dimension before assembling the stiffness.
    const overlap = Array.from({ length: 2 * degree }, (_, i) =>
        Float64Array.from({ length: 2 * degree }, (_, j) => dotAtGauss(i, j)));
    function dotAtGauss(i, j) {
        return gauss.reduce((sum, point) => {
            const first = i < degree ? point.values[i] : point.derivatives[i - degree];
            const second = j < degree ? point.values[j] : point.derivatives[j - degree];
            return sum + point.weight * first * second;
        }, 0);
    }
    function product(first, second, firstX, secondX) {
        const [i, j] = first;
        const [k, l] = second;
        return 4 * overlap[i + (firstX ? degree : 0)][k + (secondX ? degree : 0)] *
            overlap[j + (firstX ? 0 : degree)][l + (secondX ? 0 : degree)] /
            ((firstX ? width : length) * (secondX ? width : length));
    }
    const matrix = membrane.map((first, i) => Float64Array.from({ length: i + 1 }, (_, j) => {
        const second = membrane[j];
        const horizontal = first[2], otherHorizontal = second[2];
        return (horizontal === otherHorizontal ? 1 : poissonRatio) *
            product(first, second, horizontal, otherHorizontal) +
            halfShear * product(first, second, !horizontal, !otherHorizontal);
    }));
    for (const x of gauss) {
        for (const y of gauss) {
            const weight = x.weight * y.weight;
            const dx = new Float64Array(modes.length);
            const dy = new Float64Array(modes.length);
            const w = new Float64Array(modes.length);
            const dxy = new Float64Array(modes.length);
            modes.forEach(({ a, b }, i) => {
                const ax = a * width * (x.x + 1) / 2;
                const by = b * length * (y.x + 1) / 2;
                w[i] = Math.sin(ax) * Math.sin(by);
                dx[i] = a * Math.cos(ax) * Math.sin(by);
                dy[i] = b * Math.sin(ax) * Math.cos(by);
                dxy[i] = a * b * Math.cos(ax) * Math.cos(by);
            });
            const normal = new Float64Array(membrane.length);
            const shear = new Float64Array(membrane.length);
            membrane.forEach(([i, j, horizontal], index) => {
                const ux = 2 * x.derivatives[i] * y.values[j] / width;
                const uy = 2 * x.values[i] * y.derivatives[j] / length;
                normal[index] = horizontal ? ux : uy;
                shear[index] = horizontal ? uy : ux;
            });
            points.push({ weight, dx, dy, w, dxy, normal, shear });
        }
    }
    const lower = factor(matrix);

    function evaluate(coefficients, thickness, pressure, collect = false) {
        const rhs = new Float64Array(membrane.length);
        const slopes = points.map(({ dx, dy }) => [dot(dx, coefficients), dot(dy, coefficients)]);
        points.forEach(({ weight, normal, shear }, index) => {
            const [wx, wy] = slopes[index];
            const xx = wx * wx / 2;
            const yy = wy * wy / 2;
            for (let i = 0; i < rhs.length; i++) {
                rhs[i] -= weight * (normal[i] * (i % 2 ? yy + poissonRatio * xx : xx + poissonRatio * yy) +
                    shear[i] * halfShear * wx * wy);
            }
        });
        const inPlane = substitute(lower, rhs);
        const modulus = glassModulus / (1 - poissonRatio ** 2);
        const pressureScale = pressure / (1000 * modulus * thickness);
        const gradient = new Float64Array(modes.length);
        const stresses = [];
        let energy = 0;
        modes.forEach(({ mean }, i) => {
            const stiffness = bending[i] * thickness ** 2;
            gradient[i] = stiffness * coefficients[i] - pressureScale * mean;
            energy += coefficients[i] * (stiffness * coefficients[i] / 2 - pressureScale * mean);
        });
        points.forEach(({ weight, dx, dy, w, dxy, normal, shear }, index) => {
            const [wx, wy] = slopes[index];
            let ex = wx * wx / 2;
            let ey = wy * wy / 2;
            let gamma = wx * wy;
            for (let i = 0; i < inPlane.length; i += 2) {
                ex += normal[i] * inPlane[i];
                ey += normal[i + 1] * inPlane[i + 1];
                gamma += shear[i] * inPlane[i] + shear[i + 1] * inPlane[i + 1];
            }
            const xx = ex + poissonRatio * ey;
            const yy = ey + poissonRatio * ex;
            const xy = halfShear * gamma;
            energy += weight * (ex * xx + ey * yy + gamma * xy) / 2;
            for (let i = 0; i < gradient.length; i++) {
                gradient[i] += weight * ((xx * wx + xy * wy) * dx[i] + (yy * wy + xy * wx) * dy[i]);
            }
            if (collect) {
                let curvatureX = 0;
                let curvatureY = 0;
                for (let i = 0; i < modes.length; i++) {
                    curvatureX -= modes[i].a ** 2 * w[i] * coefficients[i];
                    curvatureY -= modes[i].b ** 2 * w[i] * coefficients[i];
                }
                const twist = dot(dxy, coefficients);
                for (const face of [-thickness / 2, thickness / 2]) {
                    const sx = modulus * (xx + face * (curvatureX + poissonRatio * curvatureY));
                    const sy = modulus * (yy + face * (curvatureY + poissonRatio * curvatureX));
                    const shearStress = modulus * (xy + face * 2 * halfShear * twist);
                    const mid = (sx + sy) / 2;
                    const radius = Math.hypot((sx - sy) / 2, shearStress);
                    stresses.push([mid + radius, mid - radius, weight]);
                }
            }
        });
        return { energy, gradient, stresses };
    }

    const recentSolutions = new Map();
    function response(thickness, pressure, collect = false, allowWarmStart = true) {
        if (pressure === 0 && !collect) return { centre: 0, mean: 0, stresses: [] };
        const scales = bending.map((entry) => 1 / (thickness * Math.sqrt(entry)));
        const rhsNorm = Math.hypot(...modes.map(({ mean }, i) =>
            mean * scales[i] * pressure * (1 - poissonRatio ** 2) / (1000 * glassModulus * thickness)));
        const evaluateScaled = (position, includeStress = false) => {
            const state = evaluate(position.map((value, i) => value * scales[i]), thickness, pressure, includeStress);
            state.gradient = state.gradient.map((value, i) => value * scales[i]);
            return state;
        };
        const seed = allowWarmStart ? recentSolutions.get(thickness) : undefined;
        const ratio = seed ? pressure / seed.pressure : 0;
        const warmStart = Math.abs(ratio) >= 0.8 && Math.abs(ratio) <= 1.25;
        let position = warmStart ? seed.position.map(value => value * ratio) : new Float64Array(modes.length);
        let current = evaluateScaled(position);
        const inverse = modes.map((_, i) => Float64Array.from(modes, (_, j) => Number(i === j)));
        for (let step = 0; Math.hypot(...current.gradient) > rhsNorm * 1e-6; step++) {
            if (step === 100) {
                if (warmStart) return response(thickness, pressure, collect, false);
                throw new Error("Plate equilibrium did not converge.");
            }
            const direction = Float64Array.from(inverse, (row) => -dot(row, current.gradient));
            const descent = dot(direction, current.gradient);
            let fraction = 1;
            let nextPosition;
            let next;
            do {
                nextPosition = position.map((value, i) => value + fraction * direction[i]);
                next = evaluateScaled(nextPosition);
                if (next.energy <= current.energy + 1e-4 * fraction * descent) break;
                fraction /= 2;
                if (fraction < 1e-9) {
                    if (warmStart) return response(thickness, pressure, collect, false);
                    throw new Error("Plate equilibrium did not converge.");
                }
            } while (true);
            const change = direction.map((value) => value * fraction);
            const gradientChange = next.gradient.map((value, i) => value - current.gradient[i]);
            const curvature = dot(change, gradientChange);
            if (curvature > 0) {
                const product = Float64Array.from(inverse, (row) => dot(row, gradientChange));
                const multiplier = (1 + dot(gradientChange, product) / curvature) / curvature;
                inverse.forEach((row, i) => row.forEach((_, j) => {
                    row[j] += multiplier * change[i] * change[j] -
                        (product[i] * change[j] + change[i] * product[j]) / curvature;
                }));
            }
            current = next;
            position = nextPosition;
        }
        if (pressure !== 0) recentSolutions.set(thickness, { pressure, position });
        const coefficients = position.map((value, i) => value * scales[i]);
        return {
            centre: modes.reduce((sum, mode, i) => sum + mode.centre * coefficients[i], 0),
            mean: modes.reduce((sum, mode, i) => sum + mode.mean * coefficients[i], 0),
            stresses: collect ? evaluateScaled(position, true).stresses : []
        };
    }
    return response;
}

function breakage(stresses, glassType, area) {
    const residual = compression[glassType];
    const risk = stresses.reduce((sum, [maximum, minimum, weight]) => {
        const tension = maximum - residual;
        if (tension <= 0) return sum;
        const ratio = Math.max(-1, Math.min(1, (minimum - residual) / tension));
        const factor = 0.8 + 0.06 * ratio + 0.031 * ratio ** 2 + 0.039 * ratio ** 3 +
            0.055 * ratio ** 4 + 0.022 * ratio ** 5 - 0.005 * ratio ** 6;
        return sum + weight * (factor * tension) ** 7;
    }, 0);
    // Annex A2 constant converted from Pa and m² to MPa and mm².
    return -Math.expm1(-2.86e-17 * area * (3 / 60) ** (7 / 16) * risk);
}

if (typeof module !== "undefined") {
    module.exports = { plateModel, breakage, effectiveThickness, nominalThickness };
}

const breakageLimit = 0.008;
const pressureLimit = 15;
const atmosphericPressure = 101.325;

function prepareAssessment(input, order) {
    const { width, length, gap, wind, panes } = input;
    const area = width * length;
    const response = plateModel(width, length, order);
    const sections = panes.map(({ plies, interlayer, shear }) => {
        const thicknesses = plies.map(({ nominal }) => nominalThickness[nominal]);
        return plies.length === 1 ?
            { deflection: thicknesses[0], stress: thicknesses } :
            effectiveThickness(...thicknesses, interlayer, shear, Math.min(width, length));
    });

    function loadPanes(load) {
        const outer = (pressure) => response(sections[0].deflection, pressure);
        if (sections.length === 1) return { pressures: [load], deformations: [outer(load)] };

        const inner = (pressure) => response(sections[1].deflection, pressure);
        let low = Math.min(0, load);
        let high = Math.max(0, load);
        function cavityState(cavity) {
            const pressures = [load - cavity, cavity];
            const deformations = [outer(pressures[0]), inner(pressures[1])];
            const relativeVolume = 1 + (deformations[1].mean - deformations[0].mean) / gap;
            // Cross-multiply Boyle's law so trial volumes can pass through zero.
            const residual = (atmosphericPressure + cavity) * relativeVolume - atmosphericPressure;
            return { pressures, deformations, residual,
                contact: deformations[0].centre - deformations[1].centre >= gap };
        }
        if (load === 0) return cavityState(0);
        let lower = cavityState(low).residual;
        let upper = cavityState(high).residual;
        // Illinois false position keeps a bracket while reducing expensive plate solves.
        let previousSide = 0;
        for (let step = 0; step < 45; step++) {
            const cavity = (low * upper - high * lower) / (upper - lower);
            const trial = cavityState(cavity > low && cavity < high ? cavity : (low + high) / 2);
            if (Math.abs(trial.residual) < 1e-4) return trial;
            const pressure = trial.pressures[1];
            if (trial.residual > 0) {
                high = pressure;
                upper = trial.residual;
                if (previousSide === 1) lower /= 2;
                previousSide = 1;
            } else {
                low = pressure;
                lower = trial.residual;
                if (previousSide === -1) upper /= 2;
                previousSide = -1;
            }
        }
        throw new Error("Cavity equilibrium did not converge.");
    }

    const directions = panes.length === 2 ? [1, -1] : [1];
    function strength(pressure) {
        let governing = { probability: -1 };
        for (const direction of directions) {
            const loads = loadPanes(pressure * direction);
            if (loads.contact) return { contact: true };
            panes.forEach(({ plies }, pane) => {
                const load = panes.length === 2 ? loads.pressures[pane] / 0.9 : loads.pressures[pane];
                plies.forEach(({ type }, ply) => {
                    const stresses = response(sections[pane].stress[ply], load, true).stresses;
                    const probability = breakage(stresses, type, area);
                    if (probability > governing.probability) governing = { probability, direction, pane, ply };
                });
            });
        }
        return governing;
    }

    const designPressure = 1.6 * wind;
    const specified = strength(designPressure);
    const serviceCases = directions.map((direction) => loadPanes(0.7 * wind * direction));
    if (specified.contact || serviceCases.some((load) => load.contact)) {
        throw new Error("Estimated centre closure reaches the nominal cavity width.");
    }
    const deflections = panes.map((_, index) => Math.max(...serviceCases.map(({ deformations }) =>
        Math.abs(deformations[index].centre))));
    const checks = { specified, deflections, sections };
    return { checks, capacity: () => findCapacity(designPressure, specified, strength) };
}

function findCapacity(designPressure, specified, strength) {
    const designPasses = specified.probability <= breakageLimit;
    let low = designPasses ? designPressure : 0;
    let high = designPasses ? pressureLimit : designPressure;
    const upper = designPasses && high !== designPressure ? strength(high) : specified;
    let boundedByContact = Boolean(upper.contact);
    const capped = !upper.contact && upper.probability <= breakageLimit;
    if (capped) low = high;
    while (high - low > 0.01) {
        const trial = (low + high) / 2;
        const state = strength(trial);
        if (state.contact || state.probability > breakageLimit) {
            high = trial;
            boundedByContact = Boolean(state.contact);
        } else {
            low = trial;
        }
    }
    if (boundedByContact) throw new Error("Estimated cavity closure occurs before the breakage limit.");
    return { resistance: low, capped };
}

function runAssessment(input, order) {
    const model = prepareAssessment(input, order);
    return { ...model.checks, ...model.capacity() };
}

function assess(input, onChecks = () => {}) {
    const differs = (a, b, absolute) => Math.abs(a - b) > Math.max(absolute, 0.025 * Math.abs(b));
    const checksAgree = (a, b) => !differs(a.specified.probability, b.specified.probability, 0.0001) &&
        (a.specified.probability <= breakageLimit) === (b.specified.probability <= breakageLimit) &&
        !a.deflections.some((value, index) => differs(value, b.deflections[index], 0.08));
    let lower = prepareAssessment(input, 3);
    let order = 4;
    let upper = prepareAssessment(input, order);
    while (!checksAgree(lower.checks, upper.checks) && order < 7) {
        lower = upper;
        upper = prepareAssessment(input, ++order);
    }
    if (!checksAgree(lower.checks, upper.checks)) {
        throw new Error("The design-wind checks remained sensitive to plate refinement.");
    }
    onChecks(upper.checks);

    let previous = lower.capacity();
    for (; order <= 7; order++) {
        const result = upper.capacity();
        if (!differs(previous.resistance, result.resistance, 0.06) &&
            checksAgree(lower.checks, upper.checks)) {
            return { ...upper.checks, ...result };
        }
        previous = result;
        if (order < 7) {
            lower = upper;
            upper = prepareAssessment(input, order + 1);
        }
    }
    throw new Error("The maximum resistance remained sensitive to plate refinement.");
}

if (typeof self !== "undefined") {
    self.onmessage = ({ data }) => {
        try {
            self.postMessage({ result: assess(data, checks => self.postMessage({ checks })) });
        } catch (error) {
            self.postMessage({ error: error.message });
        }
    };
}
if (typeof module !== "undefined") Object.assign(module.exports, { assess, runAssessment });
