[CALMness](../README.md) › [Docs](README.md) › Getting started

# Getting started

A whole page you can copy, then the five choices that matter.

```html
<!doctype html>
<html lang="en-AU" data-app="sous" data-pattern="meadow">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Sous</title>
  <link rel="stylesheet" href="packages/css/dist/calmness.css">
</head>
<body class="calm-screen">
  <a class="calm-skip" href="#main">Skip to content</a>
  <header class="calm-header" data-lean>
    <div class="calm-search calm-header__ask" data-standalone data-placeholder="Ask, for example: what expires this week"></div>
  </header>

  <main class="calm-content" id="main">
    <h1 class="calm-title-1">Today</h1>
    <div class="calm-board">
      <section class="calm-card" data-glass>
        <div class="calm-stat" data-size="lg"><span class="calm-stat__label">Use soon</span><span class="calm-stat__value">3 items</span><span class="calm-caption">Milk is first, tomorrow</span></div>
      </section>
      <section class="calm-card">
        <fieldset class="calm-checks"><legend>Shopping list</legend>
          <label class="calm-check" data-done><input type="checkbox">Brown rice</label>
          <label class="calm-check" data-done><input type="checkbox">Coffee</label>
        </fieldset>
      </section>
    </div>
  </main>

  <nav class="calm-bottomnav">
    <button class="calm-bottomnav__item" aria-current="page"><i data-icon="house"></i>Home</button>
    <div class="calm-talk"></div>
    <button class="calm-bottomnav__item" popovertarget="all-places" aria-haspopup="menu"><i data-icon="layers"></i>All</button>
  </nav>
  <div class="calm-menu" id="all-places" popover role="menu" aria-label="All places" data-pointed>
    <a class="calm-menu__item" role="menuitem" href="#pantry"><i data-icon="shopping-cart"></i>Pantry</a>
    <a class="calm-menu__item" role="menuitem" href="#settings"><i data-icon="settings"></i>Settings</a>
  </div>

  <script src="packages/css/dist/calmness.js"></script>
</body>
</html>
```

## The five choices

1. **Accent:** `data-app` (`calm`, `fintuition`, `sous`, `pip`). One per app. See [AppAccents](components/AppAccents.md).
2. **Density:** leave `data-density` out and it follows the device. On the Pi set `data-density="kiosk" data-kiosk`. See [Density](components/Density.md).
3. **Theme:** leave `data-theme` out to follow the system. The Pi uses `dark`.
4. **Background:** `data-pattern`, or nothing. Fintuition has `money` and Sous has `meadow`. Give people a way to turn its motion off. See [Patterns](components/Patterns.md).
5. **One hero:** the number the screen is about gets `data-size="lg"`, and the only `data-glass`.

## What the script does

It finds components on load and in anything added later, so there is nothing to call. Components report changes as events: `calm:change`, `calm:select`, `calm:sort`. In React, put `data-calm-managed` on anything React draws and the script leaves it alone.

## Next

- [Every component](components/README.md), with markup to copy.
- [Dashboards](patterns/dashboard.md) and [helping people find things](patterns/finding-things.md).
- The [brand book](README-design-system.md) for the why.
