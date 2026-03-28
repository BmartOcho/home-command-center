import type { NextApiRequest, NextApiResponse } from 'next';
import { generateICS } from '@/lib/calendar';
import { supabase } from '@/lib/supabase';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Fetch all approved projects
    const { data: projects, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .neq('status', 'pending')
      .neq('status', 'cancelled')
      .order('start_date', { ascending: true });

    if (projectError) {
      return res.status(500).json({ message: projectError.message });
    }

    // Transform projects to calendar events
    const events = (projects || []).map((project) => ({
      title: project.title,
      description: `${project.scope || 'Home Project'} - Status: ${project.status}`,
      startDate: project.start_date,
      endDate: project.end_date,
      location: 'Home',
    }));

    // Generate ICS content
    const icsContent = generateICS(events);

    // Set response headers for file download
    res.setHeader('Content-Type', 'text/calendar');
    res.setHeader('Content-Disposition', 'attachment; filename="home-projects.ics"');
    res.setHeader('Content-Length', Buffer.byteLength(icsContent));

    return res.status(200).send(icsContent);
  } catch (error) {
    console.error('Calendar generation error:', error);
    return res.status(500).json({ message: 'Server error' });
  }
}
