/* Global reset and design tokens. Change the palette here. */
:root {
  --primary-color: #1f3a4d;
  --secondary-color: #6b7280;
  --accent-color: #2a9d8f;
  --background-primary: #fafaf9;
  --background-secondary: #f1f5f4;
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --border-light: #e5e7eb;
  --shadow-subtle: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --shadow-medium: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);

  --font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  --font-heading: 'Playfair Display', Georgia, serif;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: var(--font-primary);
  background-color: var(--background-primary);
  color: var(--text-primary);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  width: 100%;
  overflow-x: hidden;
}

#root { width: 100%; min-height: 100vh; }
.App { width: 100%; min-height: 100vh; display: flex; flex-direction: column; }
.main-content { flex: 1; width: 100%; padding-top: 80px; display: flex; flex-direction: column; }

h1, h2, h3 { font-family: var(--font-heading); color: var(--primary-color); line-height: 1.25; }
a { color: var(--accent-color); }

/* Shared page container */
.page { max-width: 1000px; width: 100%; margin: 0 auto; padding: 48px 24px 64px; }
.page h1 { font-size: 40px; margin-bottom: 24px; }
.page h2 { margin: 32px 0 8px; }
.empty-state { color: var(--text-secondary); padding: 24px 0; }

/* Buttons */
.btn {
  display: inline-block; padding: 12px 32px; border-radius: 8px;
  text-decoration: none; font-weight: 500; font-size: 16px; text-align: center;
  transition: all 0.3s ease; border: 2px solid transparent; cursor: pointer;
}
.btn-primary { background-color: var(--primary-color); color: white; }
.btn-primary:hover { background-color: #14293a; transform: translateY(-2px); box-shadow: var(--shadow-medium); }
.btn-secondary { background-color: transparent; color: var(--primary-color); border-color: var(--primary-color); }
.btn-secondary:hover { background-color: var(--primary-color); color: white; transform: translateY(-2px); }

/* Filter chips (Resources, Gallery) */
.filters { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
.filter-chip {
  padding: 6px 16px; border-radius: 999px; border: 1px solid var(--border-light);
  background: white; color: var(--text-secondary); font: inherit; font-size: 14px; cursor: pointer;
}
.filter-chip:hover { border-color: var(--accent-color); }
.filter-chip.active { background: var(--primary-color); border-color: var(--primary-color); color: white; }

@media (max-width: 640px) {
  .page h1 { font-size: 32px; }
}
