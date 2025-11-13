import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import sharp from 'sharp';

const FALLBACK_URL = 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=1600&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=';

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    const finalPrompt =
      (prompt && String(prompt).trim().length > 0)
        ? String(prompt)
        : `Realistic cinematic portrait of a young man, glowing tan skin, stylish modern haircut, white shirt slightly unbuttoned, moody warm lighting, blurred city background at dusk, shallow depth of field, luxury fashion photoshoot aesthetic, cinematic color grading, soft key light on face, detailed natural skin texture, elegant composition.`;

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ url: FALLBACK_URL, note: 'OPENAI_API_KEY not set. Returning a curated fallback image.' });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    // Generate at closest allowed size (1024x1792) then crop to 2:3 (1024x1536)
    const size: '1024x1792' = '1024x1792';

    const response = await client.images.generate({
      model: 'gpt-image-1',
      prompt: `${finalPrompt} High-end luxury editorial, photorealistic, anamorphic bokeh, Rembrandt-inspired soft key, warm tungsten practicals, premium lensing, editorial color science.`,
      size,
      quality: 'hd'
    });

    const b64 = response.data?.[0]?.b64_json;
    if (!b64) {
      return NextResponse.json({ url: FALLBACK_URL, note: 'Image API returned no data; showing fallback image.' });
    }

    // Crop to 2:3 (1024x1536) using sharp
    const input = Buffer.from(b64, 'base64');
    const cropped = await sharp(input)
      .resize({ width: 1024, height: 1536, fit: 'cover', position: 'centre' })
      .png({ compressionLevel: 9 })
      .toBuffer();
    const outB64 = cropped.toString('base64');
    const url = `data:image/png;base64,${outB64}`;
    return NextResponse.json({ url });
  } catch (err) {
    return NextResponse.json({ url: FALLBACK_URL, note: 'Generation error; showing fallback image.' });
  }
}
