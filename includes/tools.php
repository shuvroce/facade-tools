<?php
$tools = [
    [
        'slug' => 'wind-load',
        'title' => 'Wind Load',
        'short' => 'BNBC 2020 components and cladding pressures for walls and flat roofs.',
        'icon' => 'building',
    ],
    [
        'slug' => 'glass-strength',
        'title' => 'Glass Check',
        'short' => 'Four-edge wind check for single, laminated and double glazing.',
        'icon' => 'glass',
    ],
    [
        'slug' => 'frame-check',
        'title' => 'Frame Check',
        'short' => 'Compare aluminium and reinforced mullions for bending strength and deflection.',
        'icon' => 'frame',
    ],
    [
        'slug' => 'rajuk-far',
        'title' => 'Floor Area Ratio (FAR)',
        'short' => 'Estimate residential floor area under RAJUK rules.',
        'icon' => 'building',
    ],

    [
        'slug' => 'glass-fin',
        'title' => 'Glass Fin',
        'short' => 'Check fin thickness, depth, deflection and lateral-torsional buckling under wind.',
        'icon' => 'glass',
    ],
    [
        'slug' => 'glass-u-value',
        'title' => 'Glass U-Value',
        'short' => 'Centre-of-glass U-value using EN 673:2011 reference conditions.',
        'icon' => 'thermal',
    ],
    [
        'slug' => 'glass-stc',
        'title' => 'Glass STC',
        'short' => 'Estimate STC from glass thickness, interlayers and air gaps.',
        'icon' => 'sound',
    ],
    [
        'slug' => 'shgc-vlt',
        'title' => 'SHGC / Visible Light',
        'short' => 'Typical solar and daylight performance.',
        'icon' => 'sun',
    ],

    [
        'slug' => 'weight',
        'title' => 'Section Weight',
        'short' => 'Mass and area for steel and aluminium sections.',
        'icon' => 'weight',
    ],
    [
        'slug' => 'merge-pdf',
        'title' => 'Merge PDF',
        'short' => 'Combine PDF files in your browser.',
        'icon' => 'pdf',
    ],
    [
        'slug' => 'unit-converter',
        'title' => 'Unit Converter',
        'short' => 'Convert engineering units quickly.',
        'icon' => 'convert',
    ],
    [
        'slug' => 'thermal-movement',
        'title' => 'Thermal Movement',
        'short' => 'Expansion and contraction of materials.',
        'icon' => 'expand',
    ]
];

function tool_icon(string $name): string
{
    $paths = [
        'frame' => '<path d="M3 3h18v18H3zM9 3v18M15 3v18M3 12h18"/>',
        'building' => '<path d="M3 21h18M6 21V3h12v18M9 7h6M9 11h6M9 15h6M10 21v-3h4v3"/>',
        'weight' => '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M12 12v3"/><path d="M10.5 15h3"/>',
        'convert' => '<path d="M4 8h13"/><path d="m14 5 3 3-3 3"/><path d="M20 16H7"/><path d="m10 13-3 3 3 3"/>',
        'thermal' => '<path d="M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0Z"/><path d="M12 9v6"/>',
        'glass' => '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
        'pdf' => '<path d="M7 3h7l4 4v14H7V3Z"/><path d="M14 3v5h5"/><path d="M9.5 13h5"/><path d="M9.5 16h5"/>',
        'sound' => '<path d="M5 10v4h3l4 3V7l-4 3H5Z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
        'expand' => '<path d="M4 12h16"/><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/>',
        'sun' => '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/>',
    ];

    $path = $paths[$name] ?? $paths['glass'];

    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $path . '</svg>';
}
