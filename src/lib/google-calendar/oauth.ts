import { google } from 'googleapis'

const getRedirectUri = (origin?: string) =>
  origin ? `${origin}/api/calendar/callback` : (process.env.GOOGLE_REDIRECT_URI ?? 'http://localhost:3000/api/calendar/callback')

export function createOAuth2Client(redirectUri?: string) {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri ?? getRedirectUri()
  )
}

export const oauth2Client = createOAuth2Client()

export function getAuthUrl(redirectUri?: string): string {
  const uri = redirectUri ?? process.env.GOOGLE_REDIRECT_URI ?? 'http://localhost:3000/api/calendar/callback'
  const client = createOAuth2Client(uri)
  return client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/calendar.events'],
    redirect_uri: uri,
  })
}
