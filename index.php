<?php
$pageTitle = 'Façade Tools';
require __DIR__ . '/includes/tools.php';
require __DIR__ . '/includes/header.php';
?>
<!-- <section class="hero">
    <h1>Façade Engineering Tools,<br>All in one place.</h1>
    <p>Internal calculation utilities for the Arman Engineering Ltd. team.</p>
</section> -->

<section class="tool-grid" aria-label="Tools">
    <?php foreach ($tools as $tool): ?>
        <a class="tool-card" href="<?= $appRoot . htmlspecialchars($tool['slug']) ?>">
            <span class="tool-icon"><?= tool_icon($tool['icon']) ?></span>
            <h2><?= htmlspecialchars($tool['title']) ?></h2>
            <p><?= htmlspecialchars($tool['short']) ?></p>
            <!-- <span class="card-arrow">Open tool →</span> -->
        </a>
    <?php endforeach; ?>
</section>
<?php require __DIR__ . '/includes/footer.php'; ?>
