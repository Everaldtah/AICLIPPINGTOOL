import { NextRequest, NextResponse } from 'next/server'

const PLATFORM_OAUTH_URLS: Record<string, string> = {
  twitter: 'https://twitter.com/i/oauth2/authorize',
  tiktok: 'https://www.tiktok.com/auth/authorize/',
  youtube: 'https://accounts.google.com/o/oauth2/v2/auth',
  instagram: 'https://api.instagram.com/oauth/authorize',
}

const PLATFORM_SCOPES: Record<string, string> = {
  twitter: 'tweet.read tweet.write users.read offline.access',
  tiktok: 'user.info.basic video.upload',
  youtube: 'https://www.googleapis.com/auth/youtube.upload',
  instagram: 'user_profile,user_media',
}

export async function GET(
  req: NextRequest,
  { params }: { params: { platform: string } }
) {
  const { platform } = params
  const { searchParams } = new URL(req.url)
  const action = searchParams.get('action')

  if (!PLATFORM_OAUTH_URLS[platform]) {
    return NextResponse.json({ error: `Unknown platform: ${platform}` }, { status: 400 })
  }

  // Handle OAuth callback
  if (action === 'callback') {
    const code = searchParams.get('code')
    if (!code) {
      return NextResponse.json({ error: 'No authorization code' }, { status: 400 })
    }

    // In production: exchange code for access token here
    // For now return success signal
    return NextResponse.json({
      platform,
      connected: true,
      message: 'OAuth flow complete. Exchange code for token in production.',
      code,
    })
  }

  // Return OAuth URL info for the frontend to redirect to
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
  const redirectUri = `${appUrl}/api/auth/${platform}?action=callback`

  const clientIds: Record<string, string> = {
    twitter: process.env.TWITTER_API_KEY ?? '',
    tiktok: process.env.TIKTOK_CLIENT_KEY ?? '',
    youtube: process.env.YOUTUBE_CLIENT_ID ?? '',
    instagram: process.env.META_APP_ID ?? '',
  }

  return NextResponse.json({
    platform,
    authUrl: PLATFORM_OAUTH_URLS[platform],
    scopes: PLATFORM_SCOPES[platform],
    redirectUri,
    clientId: clientIds[platform] ? '***configured***' : 'not-configured',
  })
}
