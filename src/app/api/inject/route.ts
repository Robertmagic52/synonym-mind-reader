import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      injectId?: string;
      word?: string;
      format?: 'get-value' | 'get-word' | 'post-json' | 'post-form';
    };

    const injectId = (body.injectId || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const word = (body.word || '').trim();
    const format = body.format || 'get-value';

    if (!injectId || !word) {
      return NextResponse.json(
        { ok: false, error: 'Missing injectId or word' },
        { status: 400 }
      );
    }

    const baseUrl = `https://11z.co/_w/${encodeURIComponent(injectId)}/selection`;
    let targetUrl = baseUrl;
    const fetchOptions: RequestInit = {
      method: 'GET',
      cache: 'no-store',
    };

    switch (format) {
      case 'get-value':
        targetUrl = `${baseUrl}?value=${encodeURIComponent(word)}`;
        break;
      case 'get-word':
        targetUrl = `${baseUrl}?word=${encodeURIComponent(word)}`;
        break;
      case 'post-json':
        fetchOptions.method = 'POST';
        fetchOptions.headers = { 'Content-Type': 'application/json' };
        fetchOptions.body = JSON.stringify({ value: word, selection: word, word });
        break;
      case 'post-form':
        fetchOptions.method = 'POST';
        fetchOptions.headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
        fetchOptions.body = new URLSearchParams({ value: word, selection: word }).toString();
        break;
    }

    const upstream = await fetch(targetUrl, fetchOptions);
    const text = await upstream.text().catch(() => '');

    return NextResponse.json({
      ok: upstream.ok,
      status: upstream.status,
      url: targetUrl,
      responsePreview: text.slice(0, 200),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Inject request failed' },
      { status: 500 }
    );
  }
}
