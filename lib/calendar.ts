import { format, parse } from 'date-fns';

export interface CalendarEvent {
  title: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  location?: string;
}

/**
 * Generate ICS calendar file content
 * Compatible with Outlook, Google Calendar, Apple Calendar, etc.
 */
export const generateICS = (events: CalendarEvent[]): string => {
  const now = new Date();
  const timestamp = format(now, "yyyyMMdd'T'HHmmss'Z'");

  let ics = 'BEGIN:VCALENDAR\n';
  ics += 'VERSION:2.0\n';
  ics += 'PRODID:-//Home Command Center//EN\n';
  ics += 'CALSCALE:GREGORIAN\n';
  ics += `METHOD:PUBLISH\n`;
  ics += `X-WR-CALNAME:Home Command Center\n`;
  ics += `X-WR-TIMEZONE:UTC\n`;

  events.forEach((event, index) => {
    const startDate = parse(event.startDate, 'yyyy-MM-dd', new Date());
    const endDate = parse(event.endDate, 'yyyy-MM-dd', new Date());

    ics += 'BEGIN:VEVENT\n';
    ics += `UID:${event.title.replace(/\s+/g, '-').toLowerCase()}-${index}@homecommandcenter\n`;
    ics += `DTSTAMP:${timestamp}\n`;
    ics += `DTSTART;VALUE=DATE:${format(startDate, 'yyyyMMdd')}\n`;
    ics += `DTEND;VALUE=DATE:${format(new Date(endDate.getTime() + 86400000), 'yyyyMMdd')}\n`;
    ics += `SUMMARY:${escapeICS(event.title)}\n`;
    ics += `DESCRIPTION:${escapeICS(event.description)}\n`;
    if (event.location) {
      ics += `LOCATION:${escapeICS(event.location)}\n`;
    }
    ics += 'STATUS:CONFIRMED\n';
    ics += 'END:VEVENT\n';
  });

  ics += 'END:VCALENDAR';

  return ics;
};

/**
 * Escape special characters for ICS format
 */
const escapeICS = (text: string): string => {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\n/g, '\\n');
};

/**
 * Download ICS file to user's device
 */
export const downloadICS = (content: string, filename: string = 'calendar.ics'): void => {
  const blob = new Blob([content], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

/**
 * Generate email-safe calendar attachment
 */
export const generateCalendarAttachment = (content: string): { buffer: Buffer; filename: string } => {
  const buffer = Buffer.from(content, 'utf-8');
  return {
    buffer,
    filename: `calendar-${Date.now()}.ics`,
  };
};
