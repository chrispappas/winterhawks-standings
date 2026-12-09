// Checks each site's config against its seed data and Worker config, so they can't drift apart.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SITES } from '../sites/index.js';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const WRANGLER = { wpghockey: '../wrangler.toml' };

for (const name of SITES) {
  test(`${name}: config, seed data and Worker config agree`, async () => {
    const site = (await import(`../sites/${name}/config.js`)).default;
    const seed = JSON.parse(read(`../sites/${name}/public/leagues.json`)).leagues.map((l) => l.id);
    assert.ok(site.title, 'has a title');
    if (site.leagues) assert.deepEqual(seed, site.leagues, 'seed lists exactly the configured divisions');
    for (const id of seed) assert.ok(existsSync(new URL(`../sites/${name}/public/data/${id}.json`, import.meta.url)), `seed for ${id}`);
    if (site.defaultLeague) assert.ok(seed.includes(site.defaultLeague), 'default division is in the seed');
    if (site.defaultTeam) {
      const teams = JSON.parse(read(`../sites/${name}/public/data/${site.defaultLeague}.json`)).standings.map((t) => t.team);
      assert.ok(teams.includes(site.defaultTeam), 'default team is in the default division');
    }
    const manifest = JSON.parse(read(`../sites/${name}/public/manifest.webmanifest`));
    assert.equal(manifest.short_name, site.appName, 'manifest short_name matches appName (the iPhone name)');
    assert.equal(manifest.description, site.share.description, 'manifest description matches the link-preview description');
    for (const { src } of [...manifest.icons, ...(manifest.screenshots ?? [])]) assert.ok(existsSync(new URL(`../sites/${name}/public${src}`, import.meta.url)), `${src} present`);
    if (site.logo) assert.ok(existsSync(new URL(`../sites/${name}/public${site.logo.src}`, import.meta.url)), `${site.logo.src} present`);

    const wrangler = read(WRANGLER[name]);
    assert.ok(wrangler.includes(`directory = "./dist/${name}"`), 'Worker serves this site\'s build');
    const vars = /LEAGUES = "([^"]*)"/.exec(wrangler)?.[1];
    assert.deepEqual(vars ? vars.split(',') : null, site.leagues, 'Worker LEAGUES matches the site\'s divisions');
  });
}
