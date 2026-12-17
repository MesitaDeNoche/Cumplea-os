import { NextResponse } from 'next/server';
import { readdir } from 'node:fs/promises';
import path from 'node:path';

export async function GET() {
  try {
    const folder = path.join(process.cwd(), 'public', 'images', 'boveda');
    const files = await readdir(folder, { withFileTypes: true });
    const images = files
      .filter(file => file.isFile() && /\.(jpe?g|png|gif|webp)$/i.test(file.name))
      .map(file => file.name)
      .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    return NextResponse.json({ images });
  } catch (error) {
    console.error('Error reading boveda images:', error);
    return NextResponse.json({ images: [], error: 'No se pudieron cargar los recuerdos' }, { status: 500 });
  }
}
