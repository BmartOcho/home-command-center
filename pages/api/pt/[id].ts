import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

type Data = {
  success: boolean;
  data?: any;
  message?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, message: 'Invalid ID' });
  }

  if (req.method === 'POST') {
    return handleCreateSession(id, req, res);
  } else if (req.method === 'PATCH') {
    return handleUpdateReminder(id, req, res);
  } else {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
}

async function handleCreateSession(
  reminderId: string,
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  const { userId, sessionDate, completed, notes, durationMinutes } = req.body;

  if (!userId || !sessionDate) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('pt_sessions')
      .insert({
        reminder_id: reminderId,
        user_id: userId,
        session_date: sessionDate,
        completed,
        notes,
        duration_minutes: durationMinutes,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Create PT session error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function handleUpdateReminder(id: string, req: NextApiRequest, res: NextApiResponse<Data>) {
  const { active, exerciseName, description, frequency, sets, reps, notes } = req.body;

  try {
    const { data, error } = await supabase
      .from('pt_reminders')
      .update({
        active,
        exercise_name: exerciseName,
        description,
        frequency,
        sets,
        reps,
        notes,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Update PT reminder error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
