import { google } from 'googleapis'
import { oauth2Client } from './oauth'
import { createAdminClient } from '@/lib/supabase/admin'

interface GoogleCalendarToken {
  id: string
  admin_id: string
  access_token: string
  refresh_token: string
  expiry_date: number
  calendar_id: string
  scope: string | null
}

interface ClassSessionWithStudent {
  id: string
  scheduled_at: string | Date
  duration_minutes: number
  topic: string | null
  student?: { full_name: string }
}

async function getAuthClient(token: GoogleCalendarToken) {
  const now = Date.now()
  const expiry = Number(token.expiry_date)

  if (now > expiry - 60000) {
    oauth2Client.setCredentials({ refresh_token: token.refresh_token })
    const { credentials } = await oauth2Client.refreshAccessToken()
    const admin = createAdminClient()
    await admin.from('google_calendar_tokens').update({
      access_token: credentials.access_token!,
      expiry_date: credentials.expiry_date ?? 0,
    }).eq('id', token.id)
    oauth2Client.setCredentials(credentials)
  } else {
    oauth2Client.setCredentials({
      access_token: token.access_token,
      refresh_token: token.refresh_token,
    })
  }

  return google.calendar({ version: 'v3', auth: oauth2Client })
}

export async function createCalendarEvent(
  token: GoogleCalendarToken,
  classSession: ClassSessionWithStudent
): Promise<string | null> {
  const calendar = await getAuthClient(token)
  const start = new Date(classSession.scheduled_at)
  const end = new Date(start.getTime() + classSession.duration_minutes * 60000)

  const event = await calendar.events.insert({
    calendarId: token.calendar_id,
    requestBody: {
      summary: `Clase de inglés - ${classSession.student?.full_name ?? 'Estudiante'}`,
      description: classSession.topic ?? '',
      start: { dateTime: start.toISOString(), timeZone: 'America/Bogota' },
      end: { dateTime: end.toISOString(), timeZone: 'America/Bogota' },
      colorId: '7',
      extendedProperties: { private: { classSessionId: classSession.id } },
    },
  })

  return event.data.id ?? null
}

export async function updateCalendarEvent(
  token: GoogleCalendarToken,
  eventId: string,
  classSession: ClassSessionWithStudent
): Promise<void> {
  const calendar = await getAuthClient(token)
  const start = new Date(classSession.scheduled_at)
  const end = new Date(start.getTime() + classSession.duration_minutes * 60000)

  await calendar.events.patch({
    calendarId: token.calendar_id,
    eventId,
    requestBody: {
      summary: `Clase de inglés - ${classSession.student?.full_name ?? 'Estudiante'}`,
      description: classSession.topic ?? '',
      start: { dateTime: start.toISOString(), timeZone: 'America/Bogota' },
      end: { dateTime: end.toISOString(), timeZone: 'America/Bogota' },
    },
  })
}

export async function deleteCalendarEvent(
  token: GoogleCalendarToken,
  eventId: string
): Promise<void> {
  const calendar = await getAuthClient(token)
  await calendar.events.delete({ calendarId: token.calendar_id, eventId })
}

export interface GoogleCalendarEventItem {
  id: string
  summary: string | null
  start: string
  end: string
  htmlLink: string | null
}

export async function listUpcomingCalendarEvents(
  token: GoogleCalendarToken,
  maxResults: number = 50
): Promise<GoogleCalendarEventItem[]> {
  const calendar = await getAuthClient(token)
  const now = new Date().toISOString()
  const { data } = await calendar.events.list({
    calendarId: token.calendar_id,
    timeMin: now,
    maxResults,
    singleEvents: true,
    orderBy: 'startTime',
  })
  const events = data.items ?? []
  return events.map((e) => ({
    id: e.id!,
    summary: e.summary ?? null,
    start: e.start?.dateTime ?? e.start?.date ?? '',
    end: e.end?.dateTime ?? e.end?.date ?? '',
    htmlLink: e.htmlLink ?? null,
  }))
}
