import { NextResponse } from 'next/server';

interface SosPayload {
  tipo?: string;
  nota?: string;
}

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Falta configurar TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID en las variables de entorno.',
      },
      { status: 500 }
    );
  }

  let body: SosPayload = {};
  try {
    const payload: unknown = await request.json();
    if (payload && typeof payload === 'object') {
      const value = payload as Record<string, unknown>;
      body = {
        tipo: typeof value.tipo === 'string' ? value.tipo.slice(0, 120) : undefined,
        nota: typeof value.nota === 'string' ? value.nota.slice(0, 1000) : undefined,
      };
    }
  } catch {
    // Empty body is valid for a quick SOS press
  }

  const tipo = body.tipo?.trim() || 'SOS de Emergencia';
  const nota = body.nota?.trim();
  const hora = new Date().toLocaleString('es-MX', {
    timeZone: 'America/Mexico_City',
    dateStyle: 'short',
    timeStyle: 'short',
  });

  const lines = [
    '🚨 Alerta del Botiquín de Emergencia 💜',
    '',
    `Motivo: ${tipo}`,
    `Hora: ${hora}`,
  ];

  if (nota) {
    lines.push(`Mensaje de ella: "${nota}"`);
  }

  lines.push('', '¡Es momento de darle mucho amor y subirle el ánimo! 🫂');

  try {
    const telegramRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      signal: AbortSignal.timeout(10000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
      }),
    });

    if (!telegramRes.ok) {
      const errorData = await telegramRes.text();
      console.error('[Telegram SOS] Error:', errorData);
      return NextResponse.json(
        { ok: false, error: 'No se pudo enviar el mensaje a Telegram.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[Telegram SOS] Network error:', error);
    return NextResponse.json(
      { ok: false, error: 'Error de conexión con Telegram.' },
      { status: 500 }
    );
  }
}
