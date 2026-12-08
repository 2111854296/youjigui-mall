<template>
  <div class="home-shell">
    <AppTopbar />
    <AppHeader />
    <AppNav variant="portal" />
    <main class="home-main">
      <slot />
    </main>
    <AppFooter />
    <HomeServiceRail />
  </div>
</template>

<style scoped>
.home-shell {
  display: block;
  min-height: 100vh;
  background: var(--bg);
}
.home-main {
  display: block;
  width: 100%;
  padding-bottom: 8px;
  padding-right: 76px;
  box-sizing: border-box;
}
@media (max-width: 900px) {
  .home-main {
    padding-right: 0;
  }
}

/* Homepage-only industrial design. Preserve shared portal components and API data. */
.home-shell {
  --blue: #1455a0;
  --blue-deep: #10376b;
  --blue-ink: #122e4c;
  --brand: #1455a0;
  --brand-dark: #10376b;
  --brand-tint: #eef4fa;
  --brand-grad: linear-gradient(145deg,#102f53,#185b96);
  --grad-blue: linear-gradient(145deg,#102f53,#185b96);
  --grad-navy: linear-gradient(180deg,#14385f,#0d2543);
  --bg: #edf2f7;
  --ink: #172f48;
  --ink-2: #4a6076;
  --ink-3: #657b90;
  --line: #dce5ee;
  --r-md: 6px;
  --r-lg: 8px;
  --r-xl: 10px;
  --shadow-card: 0 2px 8px rgba(16,43,72,.06);
  --shadow-pop: 0 4px 14px rgba(16,43,72,.12);
  --maxw: 1440px;
}
.home-shell :deep(.menu-bar) { background: #102e50; border-bottom: 3px solid #327bb8; }
.home-shell :deep(.menu-bar .menu a) { color: #e4edf6; font-size: 15px; }
.home-shell :deep(.menu-bar .menu a.active),
.home-shell :deep(.menu-bar .menu a:hover) { color: #fff; }
.home-shell :deep(.menu-bar .menu a.active::after) { background: #71b8f4; }
.home-shell :deep(.menu-bar .hamburger) { color: #fff; }
.home-shell :deep(.portal-home .section) { padding-block: 24px; }
.home-shell :deep(.portal-home .section#quote) { padding-top: 0; }
.home-shell :deep(.portal-home .sec-head) { border-bottom: 1px solid var(--line); padding-bottom: 12px; margin-bottom: 16px; }
.home-shell :deep(.portal-home .sec-head h2) { font-size: 23px; font-weight: 800; }
.home-shell :deep(.portal-home .sec-head h2::before) { border-radius: 0; width: 4px; height: 22px; }
.home-shell :deep(.portal-home .cat-detail),
.home-shell :deep(.portal-home .notice-card),
.home-shell :deep(.portal-home .stat-card),
.home-shell :deep(.portal-home .company),
.home-shell :deep(.portal-home .supply-box),
.home-shell :deep(.portal-home .news-main),
.home-shell :deep(.portal-home .news-rank),
.home-shell :deep(.portal-home .mat-row) { border: 1px solid var(--line); }
.home-shell :deep(.portal-home .cat-side) { background: var(--grad-navy); }
.home-shell :deep(.portal-home .mat-list) { gap: 18px; }
.home-shell :deep(.portal-home .mat-side) {
  background: linear-gradient(155deg,#113452,#175780) !important;
  border-top: 3px solid #65a4d3;
}
.home-shell :deep(.portal-home .mat-card) { border-radius: 5px; }
.home-shell :deep(.portal-home .mat-card .m-img) { border-radius: 4px; }
.home-shell :deep(.portal-home .chip) { border-radius: 5px; box-shadow: none; border: 1px solid var(--line); }
.home-shell :deep(.portal-home .chip.active) { border-color: var(--blue); }
.home-shell :deep(.portal-home .mat-side .more-btn) { border-radius: 4px; }
.home-shell :deep(.portal-home a:focus-visible),
.home-shell :deep(.portal-home button:focus-visible) { outline: 2px solid #398bd4; outline-offset: 2px; }
@media (max-width: 760px) {
  .home-shell :deep(.portal-home .section) { padding-block: 18px; }
  .home-shell :deep(.portal-home .sec-head h2) { font-size: 20px; }
  .home-shell :deep(.portal-home .mat-list) { gap: 12px; }
}
@media (max-width: 1024px) {
  .home-shell :deep(.head-main .container) { flex-wrap: wrap; gap: 12px; }
  .home-shell :deep(.head-main .h-search) { order: 3; flex-basis: 100%; max-width: 100%; min-width: 0; }
  .home-shell :deep(.head-main .h-actions) { margin-left: auto; }
  .home-shell :deep(.menu-bar .container) { gap: 12px; }
  .home-shell :deep(.menu-bar .menu) { gap: 14px; flex-wrap: wrap; min-width: 0; }
  .home-shell :deep(.portal-home .portal) { grid-template-columns: minmax(0,220px) minmax(0,1fr); }
  .home-shell :deep(.portal-home .mat-row) { grid-template-columns: minmax(0,170px) minmax(0,1fr); }
  .home-shell :deep(.portal-home .quote-top),
  .home-shell :deep(.portal-home .quote-mid),
  .home-shell :deep(.portal-home .news-grid),
  .home-shell :deep(.portal-home .supply-grid) { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 900px) {
  .home-shell :deep(.topbar .tb-r) { gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
  .home-shell :deep(.menu-bar .container) { height: auto; min-height: 52px; }
  .home-shell :deep(.menu-bar .menu) {
    display: flex; flex-wrap: wrap; width: 100%; gap: 4px 16px; padding-block: 8px;
  }
  .home-shell :deep(.menu-bar .menu a) { white-space: nowrap; }
  /* Keep all service actions accessible without covering search, ads or categories. */
  .home-shell :deep(.service-bar) {
    position: static; transform: none; flex-direction: row; flex-wrap: wrap;
    justify-content: center; padding: 12px; gap: 8px;
  }
  .home-shell :deep(.sv-consult) { width: auto; min-height: 44px; padding: 8px 12px; flex-direction: row; }
  .home-shell :deep(.sv-consult span) { writing-mode: horizontal-tb; letter-spacing: normal; }
  .home-shell :deep(.portal-home .mat-row) { grid-template-columns: minmax(0,1fr); }
}
@media (max-width: 760px) {
  .home-shell :deep(.portal-home .portal) { grid-template-columns: minmax(0,1fr); }
  .home-shell :deep(.portal-home .side-col > *) { min-width: 0; flex-basis: 100%; }
  .home-shell :deep(.head-main .h-actions) { margin-left: 0; }
}
</style>
