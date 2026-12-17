// src/app/lib/apiGuard.js
//
// Proteção das rotas /api/* (roda só no servidor). Toda rota passa por
// guard(), que faz três coisas antes de gastar uma chamada externa:
//   1. só atende pedidos vindos das páginas do próprio site
//   2. limita quantos pedidos cada IP faz por minuto
//   3. transforma erro inesperado em 500 genérico, sem vazar detalhe
//
// Isso é a SEGUNDA barreira. O contador fica na memória de cada instância
// da Vercel (não é global) e um bot dedicado consegue forjar cabeçalho, então
// quem segura ataque grande é o Firewall da Vercel, que bloqueia antes de a
// função rodar e não conta no limite do plano.
import { NextResponse } from 'next/server';

const WINDOW_MS = 60_000;
const MAX_TRACKED = 5_000;
const UPSTREAM_TIMEOUT_MS = 8_000;

const hits = new Map(); // "rota:ip" -> { count, resetAt }

function clientIp(request) {
  // Na Vercel esses cabeçalhos são reescritos pela borda; o visitante não
  // consegue falsificar.
  return (
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    'desconhecido'
  );
}

/** Conta o pedido; devolve 0 se pode passar ou os segundos que faltam pra liberar. */
function overLimit(key, max) {
  const now = Date.now();
  let entry = hits.get(key);

  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_TRACKED) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      // Ainda cheio = muitos IPs ao mesmo tempo. Tira o mais antigo, pra
      // memória nunca crescer sem limite.
      if (hits.size >= MAX_TRACKED) hits.delete(hits.keys().next().value);
    }
    entry = { count: 0, resetAt: now + WINDOW_MS };
    hits.set(key, entry);
  }

  entry.count += 1;
  return entry.count > max ? Math.ceil((entry.resetAt - now) / 1000) : 0;
}

/** O pedido saiu de uma página do próprio site? */
function isSameSite(request) {
  const site = request.headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';

  // Navegador antigo, sem Sec-Fetch-*: confere pelo Referer.
  try {
    return new URL(request.headers.get('referer')).host === request.headers.get('host');
  } catch {
    return false;
  }
}

export function jsonError(error, status, headers = {}) {
  return NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/**
 * Resposta JSON que a CDN da Vercel guarda por `seconds`: pedidos repetidos
 * saem do cache, sem rodar função nem gastar cota das APIs de música.
 */
export function cachedJson(data, seconds, staleSeconds = seconds) {
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=${staleSeconds}`,
    },
  });
}

/** fetch com prazo, pra API externa travada não segurar a função aberta. */
export function fetchUpstream(url, init = {}) {
  return fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS), ...init });
}

/** Texto de busca: sem espaço sobrando e com tamanho máximo. */
export function textParam(searchParams, name, max = 120) {
  return (searchParams.get(name) || '').trim().slice(0, max);
}

/** Número inteiro sempre dentro de [min, max]. */
export function intParam(searchParams, name, fallback, min, max) {
  const value = Number.parseInt(searchParams.get(name), 10);
  return Number.isNaN(value) ? fallback : Math.min(Math.max(value, min), max);
}

/** Embrulha o handler de uma rota: export const GET = guard('nome', fn, { perMinute }). */
export function guard(name, handler, { perMinute = 120 } = {}) {
  return async function guarded(request) {
    if (!isSameSite(request)) return jsonError('Acesso não permitido.', 403);

    const retryAfter = overLimit(`${name}:${clientIp(request)}`, perMinute);
    if (retryAfter) {
      return jsonError('Muitos pedidos em pouco tempo. Espera um pouco e tenta de novo.', 429, {
        'Retry-After': String(retryAfter),
      });
    }

    try {
      return await handler(request);
    } catch (err) {
      console.error(`[api/${name}]`, err);
      return jsonError('Algo deu errado. Tenta de novo.', 500);
    }
  };
}
