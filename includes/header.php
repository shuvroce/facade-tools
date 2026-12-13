<?php
$pageTitle = $pageTitle ?? 'Façade Tools';
$activeTool = $activeTool ?? null;
$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?? '';
$legacyToolPath = $activeTool && basename($requestPath) === $activeTool . '.php';
$appRoot = $legacyToolPath ? '../' : './';
$assetVersion = @filemtime(__DIR__ . '/../assets/css/app.css') ?: 1;
$commonVersion = @filemtime(__DIR__ . '/../assets/js/common.js') ?: 1;
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <script>
        (function () {
            try {
                var saved = localStorage.getItem("arman-theme");
                var theme = saved === "light" || saved === "dark"
                    ? saved
                    : (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
                document.documentElement.setAttribute("data-theme", theme);
            } catch (error) {}
        })();
    </script>
    <title><?= htmlspecialchars($pageTitle) ?> | Arman Engineering Ltd.</title>
    <link rel="icon" href="<?= $appRoot ?>assets/img/favicon.png" type="image/png">
    
    <!-- FONTS -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Outfit:wght@100..900&display=swap" rel="stylesheet">
    
    <link rel="stylesheet" href="<?= $appRoot ?>assets/css/app.css?v=<?= $assetVersion ?>">
    <script src="<?= $appRoot ?>assets/js/common.js?v=<?= $commonVersion ?>" defer></script>
</head>
<body>
<header class="site-header">
    <div class="wrap header-inner">
        <a class="brand" href="<?= $appRoot ?>" aria-label="Arman Engineering Ltd. façade tools home">
            <img class="brand-logo brand-logo-light" src="<?= $appRoot ?>assets/img/logo.png" alt="Arman Engineering Ltd." width="2021" height="820">
            <img class="brand-logo brand-logo-dark" src="<?= $appRoot ?>assets/img/logo-dark.png" alt="" aria-hidden="true" width="2021" height="820">
            <span class="brand-divider" aria-hidden="true"></span>
            <div class="brand-tag">
                <span class="brand-name">Façade Engineering Tools</span>
                <span class="brand-dept">Design Department</span>
            </div>
        </a>
        <div class="header-actions">
            <?php if ($activeTool): ?>
                <a class="back-link" href="<?= $appRoot ?>">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>
                    All tools
                </a>
            <?php endif; ?>
            <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Switch to dark theme" aria-pressed="false" title="Switch to dark theme">
                <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>
                <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.9 4.9 1.4 1.4"/><path d="m17.7 17.7 1.4 1.4"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m4.9 19.1 1.4-1.4"/><path d="m17.7 6.3 1.4-1.4"/></svg>
            </button>
        </div>
    </div>
</header>
<script>
    (function () {
        var key = "arman-theme";

        function themeButton() {
            return document.getElementById("theme-toggle");
        }

        function currentTheme() {
            return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        }

        function updateThemeButton() {
            var button = themeButton();
            if (!button) return;
            var isDark = currentTheme() === "dark";
            button.setAttribute("aria-pressed", String(isDark));
            button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
            button.title = isDark ? "Switch to light theme" : "Switch to dark theme";
        }

        function setTheme(theme) {
            document.documentElement.setAttribute("data-theme", theme);
            try {
                localStorage.setItem(key, theme);
            } catch (error) {}
            updateThemeButton();
        }

        document.addEventListener("click", function (event) {
            var target = event.target;
            if (!target || !target.closest || !target.closest("#theme-toggle")) return;
            event.stopImmediatePropagation();
            setTheme(currentTheme() === "dark" ? "light" : "dark");
        }, true);

        updateThemeButton();
    })();
</script>
<main class="wrap">
