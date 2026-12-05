/**
 * Dados de um livro para o livro aberto trocar de obra sem recarregar a página
 * (a API não é exposta no domínio do site; o SSR faz a ponte).
 * GET /livros/<slug>.json → ReaderBook
 */
import type { APIRoute } from 'astro';
import { api, isNotFound } from '../../lib/api';
import { toReaderBook } from '../../lib/books';

export const GET: APIRoute = async ({ params }) => {
  try {
    const { book } = await api.bookBySlug(params.slug ?? '');
    return new Response(JSON.stringify(toReaderBook(book)), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=0, s-maxage=30, stale-while-revalidate=60',
      },
    });
  } catch (err) {
    const status = isNotFound(err) ? 404 : 502;
    return new Response(JSON.stringify({ error: status === 404 ? 'NotFound' : 'Unavailable' }), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
};
