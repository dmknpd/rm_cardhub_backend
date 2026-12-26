#!/usr/bin/env node
/**
 * Генерирует seed-data.sql с локациями, эпизодами, картами и связями
 * cards_episodes из Rick and Morty API.
 *
 * Запуск:  node scripts/generate-seed-sql.mjs [output.sql]
 *
 * Зачем: чтобы засидить прод-БД без пересборки образа приложения —
 * файл просто заливается в postgres через psql.
 *
 * Скрипт НЕ требует npm-зависимостей и НЕ подключается к БД.
 *
 * SQL идемпотентный и НЕ разрушительный: вместо TRUNCATE используется
 * INSERT ... ON CONFLICT (id) DO UPDATE, поэтому users_cards / auctions /
 * users_tracked_cards, ссылающиеся на карты, не сносятся.
 */

import { writeFile } from 'node:fs/promises';

const API_BASE = 'https://rickandmortyapi.com/api';
const REQUEST_DELAY_MS = 500;
const MAX_RETRIES = 6;
const BASE_RETRY_DELAY_MS = 1000;

const RARITIES = ['common', 'rare', 'epic', 'legendary'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Простой детерминированный ПСЧ, чтобы перегенерация давала тот же SQL. */
function rarityFor(id) {
  let x = (id * 1103515245 + 12345) & 0x7fffffff;
  x = (x * 1103515245 + 12345) & 0x7fffffff;
  // берём старшие биты: младшие у LCG линейно коррелируют с id
  return RARITIES[(x >>> 16) % RARITIES.length];
}

async function fetchJson(url) {
  for (let attempt = 1; ; attempt++) {
    let response;
    try {
      response = await fetch(url, {
        headers: { Accept: 'application/json' },
      });
    } catch (networkError) {
      if (attempt > MAX_RETRIES) {
        throw networkError;
      }
      const delay = BASE_RETRY_DELAY_MS * 2 ** (attempt - 1);
      console.warn(
        `  ! network error on ${url}: ${networkError.message}. ` +
          `retry in ${delay}ms (${attempt}/${MAX_RETRIES})`,
      );
      await sleep(delay);
      continue;
    }

    if (response.ok) {
      return response.json();
    }

    const retryable =
      response.status === 429 || response.status === 408 || response.status >= 500;

    if (!retryable || attempt > MAX_RETRIES) {
      throw new Error(`${url} -> HTTP ${response.status}`);
    }

    const retryAfter = Number(response.headers.get('retry-after'));
    const delay =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : BASE_RETRY_DELAY_MS * 2 ** (attempt - 1);

    console.warn(
      `  ! HTTP ${response.status} on ${url}. ` +
        `retry in ${delay}ms (${attempt}/${MAX_RETRIES})`,
    );
    await sleep(delay);
  }
}

async function fetchAll(endpoint) {
  const first = await fetchJson(`${API_BASE}/${endpoint}`);
  const results = [...first.results];
  const pages = first.info.pages;

  for (let page = 2; page <= pages; page++) {
    await sleep(REQUEST_DELAY_MS);
    const data = await fetchJson(`${API_BASE}/${endpoint}?page=${page}`);
    results.push(...data.results);
    if (page % 10 === 0 || page === pages) {
      console.log(`  ${endpoint}: page ${page}/${pages}`);
    }
  }

  return results;
}

const sqlString = (value) => {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  return `'${String(value).replace(/'/g, "''")}'`;
};

const truncate = (value, max, what) => {
  const str = String(value ?? '');
  if (str.length <= max) {
    return str;
  }
  console.warn(`  ! ${what} truncated to ${max} chars: ${str}`);
  return str.slice(0, max);
};

const idFromUrl = (url) => {
  const match = /\/(\d+)$/.exec(url ?? '');
  return match ? Number(match[1]) : null;
};

const chunk = (array, size) => {
  const out = [];
  for (let i = 0; i < array.length; i += size) {
    out.push(array.slice(i, i + size));
  }
  return out;
};

const insertStatements = (table, columns, rows, conflictClause, chunkSize = 200) => {
  const lines = [];
  for (const part of chunk(rows, chunkSize)) {
    const values = part
      .map((row) => `  (${row.map((v) => (v === null ? 'NULL' : v)).join(', ')})`)
      .join(',\n');
    lines.push(
      `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(', ')}) VALUES\n${values}\n${conflictClause};`,
    );
  }
  return lines.join('\n\n');
};

async function main() {
  const outFile = process.argv[2] ?? 'seed-data.sql';

  console.log('Fetching locations...');
  const locations = await fetchAll('location');

  console.log('Fetching episodes...');
  const episodes = await fetchAll('episode');

  console.log('Fetching characters...');
  const characters = await fetchAll('character');

  // --- locations: name уникален, поэтому при дублях имени оставляем первый id
  const locationIdMap = new Map();
  const locationRows = [];
  const seenLocationNames = new Set();

  for (const loc of locations) {
    if (seenLocationNames.has(loc.name)) {
      // карта, ссылающаяся на этот id, должна указывать на оставленный id
      const kept = locationRows.find((r) => r[1] === loc.name);
      locationIdMap.set(loc.id, kept[0]);
      console.warn(`  ! duplicate location name "${loc.name}" (id ${loc.id} -> ${kept[0]})`);
      continue;
    }
    seenLocationNames.add(loc.name);
    locationIdMap.set(loc.id, loc.id);
    locationRows.push([
      loc.id,
      sqlString(truncate(loc.name, 255, 'location.name')),
      sqlString(truncate(loc.type || 'unknown', 100, 'location.type')),
      sqlString(truncate(loc.dimension || 'unknown', 100, 'location.dimension')),
    ]);
  }

  // --- episodes: episode (код S01E01) уникален
  const episodeIdMap = new Map();
  const episodeRows = [];
  const seenEpisodeCodes = new Set();

  for (const ep of episodes) {
    if (seenEpisodeCodes.has(ep.episode)) {
      console.warn(`  ! duplicate episode code "${ep.episode}" (id ${ep.id}) — skipped`);
      continue;
    }
    seenEpisodeCodes.add(ep.episode);
    episodeIdMap.set(ep.id, ep.id);

    const airDate = new Date(ep.air_date);
    episodeRows.push([
      ep.id,
      sqlString(truncate(ep.name, 255, 'episode.name')),
      sqlString(Number.isNaN(airDate.getTime()) ? '1970-01-01' : airDate.toISOString()),
      sqlString(truncate(ep.episode, 20, 'episode.episode')),
    ]);
  }

  // --- cards + cards_episodes
  const cardRows = [];
  const linkRows = [];

  for (const ch of characters) {
    const locationApiId = idFromUrl(ch.location?.url);
    const locationId =
      locationApiId === null ? null : locationIdMap.get(locationApiId) ?? null;

    cardRows.push([
      ch.id,
      sqlString(truncate(ch.name, 100, 'card.name')),
      sqlString(truncate(ch.image, 500, 'card.image')),
      sqlString(truncate(ch.species || 'unknown', 50, 'card.character_type')),
      sqlString(rarityFor(ch.id)),
      'true',
      sqlString('api'),
      locationId === null ? 'NULL' : String(locationId),
    ]);

    for (const epUrl of ch.episode ?? []) {
      const epId = idFromUrl(epUrl);
      if (epId !== null && episodeIdMap.has(epId)) {
        linkRows.push([String(ch.id), String(epId)]);
      }
    }
  }

  const parts = [];
  parts.push(`-- Seed data for Rick and Morty cardhub
-- Generated: ${new Date().toISOString()}
-- Source: ${API_BASE}
-- locations: ${locationRows.length}, episodes: ${episodeRows.length}, cards: ${cardRows.length}, cards_episodes: ${linkRows.length}
--
-- Идемпотентно: ON CONFLICT (id) DO UPDATE, без TRUNCATE.
-- Затрагивает только таблицы locations, episodes, cards, cards_episodes.

BEGIN;

${insertStatements(
  'locations',
  ['id', 'name', 'type', 'dimension'],
  locationRows,
  `ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "type" = EXCLUDED."type",
  "dimension" = EXCLUDED."dimension"`,
)}

SELECT setval(pg_get_serial_sequence('locations', 'id'), COALESCE((SELECT MAX("id") FROM "locations"), 1), true);

${insertStatements(
  'episodes',
  ['id', 'name', 'air_date', 'episode'],
  episodeRows,
  `ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "air_date" = EXCLUDED."air_date",
  "episode" = EXCLUDED."episode"`,
)}

SELECT setval(pg_get_serial_sequence('episodes', 'id'), COALESCE((SELECT MAX("id") FROM "episodes"), 1), true);

${insertStatements(
  'cards',
  ['id', 'name', 'image', 'character_type', 'rarity', 'active', 'source', 'location_id'],
  cardRows,
  `ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "image" = EXCLUDED."image",
  "character_type" = EXCLUDED."character_type",
  "rarity" = EXCLUDED."rarity",
  "active" = EXCLUDED."active",
  "source" = EXCLUDED."source",
  "location_id" = EXCLUDED."location_id",
  "updated_at" = now()`,
)}

SELECT setval(pg_get_serial_sequence('cards', 'id'), COALESCE((SELECT MAX("id") FROM "cards"), 1), true);

-- пересобираем связи только для api-карт
DELETE FROM "cards_episodes"
WHERE "card_id" IN (SELECT "id" FROM "cards" WHERE "source" = 'api');

${insertStatements(
  'cards_episodes',
  ['card_id', 'episode_id'],
  linkRows,
  'ON CONFLICT DO NOTHING',
  500,
)}

COMMIT;
`);

  await writeFile(outFile, parts.join('\n'), 'utf8');
  console.log(
    `\nDone: ${outFile} — locations: ${locationRows.length}, episodes: ${episodeRows.length}, cards: ${cardRows.length}, cards_episodes: ${linkRows.length}`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
