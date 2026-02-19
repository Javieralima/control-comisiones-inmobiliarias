import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
        return NextResponse.json({ error: 'URL required' }, { status: 400 });
    }

    try {
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
            }
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
        }

        const html = await res.text();
        const $ = cheerio.load(html);

        // Try OG image first
        let imageUrl = $('meta[property="og:image"]').attr('content') ||
            $('meta[name="twitter:image"]').attr('content');

        // Then try first img tag that is likely a content image (not icon)
        if (!imageUrl) {
            $('img').each((_, el) => {
                const src = $(el).attr('src');
                if (src && !src.includes('logo') && !src.includes('icon') && !src.includes('svg')) {
                    imageUrl = src;
                    return false; // break loop
                }
            });
        }

        // Fallback to absolute first image if restrictive filter failed
        if (!imageUrl) {
            imageUrl = $('img').first().attr('src');
        }

        // Handle relative URLs
        if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
            try {
                imageUrl = new URL(imageUrl, url).toString();
            } catch (e) {
                console.error('Error resolving relative URL', e);
            }
        }

        return NextResponse.json({ imageUrl });
    } catch (error: any) {
        console.error('Scrape error:', error);
        return NextResponse.json({ error: 'Failed to scrape', details: error.message }, { status: 500 });
    }
}
