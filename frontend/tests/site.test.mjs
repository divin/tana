import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const publicDir = new URL("../public/", import.meta.url);

test("Zola generates the accessible Tana page, module script, and Sass stylesheet", async () => {
  const [html, css, script, headerImage] = await Promise.all([
    readFile(new URL("index.html", publicDir), "utf8"),
    readFile(new URL("main.css", publicDir), "utf8"),
    readFile(new URL("scripts/main.mjs", publicDir), "utf8"),
    readFile(new URL("images/tana-header.png", publicDir)),
  ]);

  // One head, one pre-paint theme restore snippet (kohaku-theme in storage).
  assert.equal(html.split("<head>").length - 1, 1);
  assert.equal(html.split("kohaku-theme").length - 1, 1);
  assert.match(html, /<html lang="en" data-theme="coal">/);
  assert.match(html, /<title>Tana — Watched media<\/title>/);
  assert.match(html, /<h1>Watched media<\/h1>/);
  assert.match(html, /href="\/kohaku\/kohaku\.css"/);
  assert.match(html, /href="\/main\.css"/);
  assert.match(html, /type="module" src="\/scripts\/main\.mjs"/);
  // Canonical kohaku theme switcher; no tana-local switcher.
  assert.match(html, /class="theme-switch" data-set-theme/);
  assert.doesNotMatch(html, /theme-select|tana-theme/);
  // Canonical state and alert classes.
  assert.match(html, /class="state state--loading"/);
  assert.match(html, /class="state state--error"/);
  assert.match(html, /class="alert alert--error"/);
  assert.match(html, /id="kind-filter"/);
  assert.match(html, /id="status-filter"/);
  assert.match(html, /id="favorites-only"/);
  assert.match(html, /<option value="started">Started<\/option>/);
  assert.match(html, /id="activity-months"/);
  assert.match(html, /id="activity-grid"/);
  assert.match(html, /class="legend-swatch level-4"/);
  assert.match(html, /aria-live="polite"/);

  // main.css holds tana-specific rules only; tokens and canonical
  // components arrive via /kohaku/kohaku.css.
  assert.match(css, /--poster-placeholder/);
  assert.match(css, /media-card-no-poster/);
  assert.match(css, /favorite-button/);
  assert.match(css, /media-action-error/);
  assert.match(css, /\.filters \.alert--error\{grid-column:1\/-1\}/);
  assert.match(css, /\.filter-field input,.filter-field select\{display:block;box-sizing:border-box;width:100%;min-width:0;max-width:100%/);
  assert.match(css, /\.filter-field\{display:grid;width:100%;min-width:0/);
  assert.match(css, /@supports \(-webkit-touch-callout: none\)/);
  assert.match(css, /@media \(max-width: 480px\)/);
  assert.doesNotMatch(css, /html\[data-theme/);
  assert.doesNotMatch(css, /--canvas|--line:|--accent-dark|--danger:|--accent-foreground|card-bg/);
  assert.doesNotMatch(css, /table-layout/);
  assert.match(script, /createTracker/);
  assert(headerImage.length > 0);
});
