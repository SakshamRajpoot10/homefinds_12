import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { LISTING_CATEGORIES } from '@homefinds/shared';
import { generateObject } from 'ai';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const VisionListingSchema = z.object({
  suggestedTitle: z.string().max(80),
  suggestedDescription: z.string().max(400),
  suggestedCategory: z.enum(LISTING_CATEGORIES),
  suggestedCondition: z.enum(['NEW_WITH_TAGS', 'LIKE_NEW', 'GOOD', 'FAIR']),
  estimatedPriceInr: z.number().min(0).max(500000),
  disclaimer: z.string(),
});

export async function POST(req: Request) {
  const body = (await req.json()) as {
    imageDataUrl?: string;
    imageUrl?: string;
    notes?: string;
  };

  const apiKey = process.env.AI_PROVIDER_API_KEY;
  if (!apiKey || apiKey.startsWith('your_')) {
    return NextResponse.json(
      { message: 'AI Vision requires AI_PROVIDER_API_KEY configured on the server.' },
      { status: 503 },
    );
  }

  const imageSource = body.imageDataUrl || body.imageUrl;
  if (!imageSource) {
    return NextResponse.json(
      { message: 'Provide an image file or image URL to analyze.' },
      { status: 400 },
    );
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const { object } = await generateObject({
      model: google('gemini-3.5-flash-lite'),
      schema: VisionListingSchema,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: [
                'Analyze this pre-loved household item photo for HomeFinds (an Indian local Buy/Rent/Donate marketplace).',
                `Pick the best matching category from: ${LISTING_CATEGORIES.join(', ')}.`,
                'Estimate a fair second-hand INR price, visible condition grade, concise title (max 80 chars), and honest 2-sentence description.',
                body.notes ? `Seller notes: ${body.notes.slice(0, 300)}` : '',
                'Set disclaimer to: "AI Vision draft — verify title, condition, defects, and price before publishing."',
              ]
                .filter(Boolean)
                .join(' '),
            },
            {
              type: 'image',
              image: imageSource,
            },
          ],
        },
      ],
    });

    return NextResponse.json(object);
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : 'Vision analysis failed' },
      { status: 502 },
    );
  }
}
