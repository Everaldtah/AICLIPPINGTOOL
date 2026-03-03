import { NextRequest, NextResponse } from 'next/server'
import { PostResult, SocialPlatform } from '@/lib/types'

/**
 * Social media posting endpoint.
 *
 * In production, each platform case would call the real API:
 *   - Twitter: tweepy / Twitter API v2
 *   - TikTok:  TikTok Content Publishing API
 *   - YouTube: YouTube Data API v3
 *   - Instagram: Instagram Graph API
 *
 * Here we validate the request, check for connected accounts,
 * and return a realistic mock response.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      clipId,
      clipUrl,
      caption = '',
      platforms = [] as SocialPlatform[],
      accessTokens = {} as Record<SocialPlatform, string>,
    } = body

    if (!clipId && !clipUrl) {
      return NextResponse.json({ error: 'clipId or clipUrl required' }, { status: 400 })
    }
    if (!platforms.length) {
      return NextResponse.json({ error: 'At least one platform required' }, { status: 400 })
    }

    const results: PostResult[] = await Promise.all(
      platforms.map(async (platform: SocialPlatform): Promise<PostResult> => {
        // Check for access token
        if (!accessTokens[platform]) {
          return {
            platform,
            success: false,
            error: `No access token for ${platform}. Connect your account in Settings.`,
          }
        }

        // Simulate platform-specific posting
        await new Promise(r => setTimeout(r, 400 + Math.random() * 600))

        const mockUrls: Record<SocialPlatform, string> = {
          twitter: 'https://twitter.com/user/status/123456789',
          tiktok: 'https://tiktok.com/@user/video/123456789',
          youtube: 'https://youtube.com/shorts/abc123',
          instagram: 'https://instagram.com/reel/abc123/',
        }

        return {
          platform,
          success: true,
          url: mockUrls[platform],
        }
      })
    )

    return NextResponse.json({
      results,
      posted: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
    })
  } catch (err) {
    console.error('[post]', err)
    return NextResponse.json({ error: 'Posting failed' }, { status: 500 })
  }
}
