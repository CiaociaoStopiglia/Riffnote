// src/app/api/top-albums/route.js
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NextResponse } from 'next/server';
import { guard } from '../../lib/apiGuard';
import fallbackChart from './fallback.json';

// O chart da Apple muda no máximo uma vez por dia, mas o endpoint dela é
// lento (segundos) e instável: às vezes devolve 5xx, às vezes nem responde.
// Então essa rota nunca depende dela pra responder:
//   1. memória — última resposta boa, sai na hora (renovada por trás se vencida)
//   2. disco   — mesma coisa, sobrevive a reinício do servidor
//   3. Apple   — só sem cache nenhum, e com espera curta
//   4. fallback.json — foto do chart que vai junto com o código, pra home
//      nunca ficar vazia mesmo com a Apple fora do ar
const FRESH_MS = 30 * 60 * 1000;
const APPLE_TIMEOUT_MS = 6_000;
const APPLE_ATTEMPTS = 2;
const FIRST_LOAD_WAIT_MS = 3_000;

const cache = new Map(); // "country-limit" -> { data, fetchedAt }
const refreshing = new Map(); // "country-limit" -> Promise em andamento

const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400',
};

function diskPath(key) {
  return join(tmpdir(), `riffnote-top-albums-${key}.json`);
}

async function readDisk(key) {
  try {
    const entry = JSON.parse(await readFile(diskPath(key), 'utf8'));
    return entry?.data?.feed?.results?.length ? entry : null;
  } catch (err) {
    return null;
  }
}

async function fetchChart(country, limit) {
  const appleUrl = `https://rss.marketingtools.apple.com/api/v2/${country}/music/most-played/${limit}/albums.json`;
  let lastError;

  for (let attempt = 0; attempt < APPLE_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(appleUrl, {
        cache: 'no-store',
        signal: AbortSignal.timeout(APPLE_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`Apple Music respondeu ${res.status}`);
      const data = await res.json();
      if (!data?.feed?.results?.length) throw new Error('Apple Music devolveu um chart vazio');
      return data;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError;
}

// Uma busca por chave de cada vez — várias abas abrindo juntas não disparam
// várias chamadas à Apple.
function refresh(key, country, limit) {
  if (!refreshing.has(key)) {
    const pending = fetchChart(country, limit)
      .then((data) => {
        const entry = { data, fetchedAt: Date.now() };
        cache.set(key, entry);
        writeFile(diskPath(key), JSON.stringify(entry)).catch(() => {});
        return data;
      })
      .finally(() => refreshing.delete(key));
    refreshing.set(key, pending);
  }
  return refreshing.get(key);
}

function fallbackFor(limit) {
  return {
    feed: { ...fallbackChart.feed, results: fallbackChart.feed.results.slice(0, limit) },
  };
}

// Essa chamada roda no servidor do Next.js, então CORS não se aplica aqui —
// só se aplica quando o navegador chama diretamente. Por isso proxeamos.
async function handler(request) {
  const { searchParams } = new URL(request.url);
  // country e limit entram na URL da Apple e no nome do arquivo de cache,
  // então só passam valores no formato esperado.
  const countryParam = (searchParams.get('country') || 'us').toLowerCase();
  const country = /^[a-z]{2}$/.test(countryParam) ? countryParam : 'us';
  const limit = Math.min(Math.max(Number.parseInt(searchParams.get('limit'), 10) || 12, 1), 100);
  const key = `${country}-${limit}`;

  let cached = cache.get(key);
  if (!cached) {
    cached = await readDisk(key);
    if (cached) cache.set(key, cached);
  }

  if (cached) {
    if (Date.now() - cached.fetchedAt > FRESH_MS) {
      refresh(key, country, limit).catch(() => {});
    }
    return NextResponse.json(cached.data, { headers: CACHE_HEADERS });
  }

  // Sem cache nenhum: dá um prazo curto pra Apple. Se estourar, a busca
  // continua por trás (a próxima visita já pega o chart novo) e essa
  // resposta sai com a foto guardada.
  const fresh = await Promise.race([
    refresh(key, country, limit).catch(() => null),
    new Promise((resolve) => setTimeout(() => resolve(null), FIRST_LOAD_WAIT_MS)),
  ]);

  if (fresh) return NextResponse.json(fresh, { headers: CACHE_HEADERS });
  return NextResponse.json(fallbackFor(limit), { headers: { 'Cache-Control': 'no-store' } });
}

export const GET = guard('top-albums', handler, { perMinute: 60 });
