import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

type Data = {
  success: boolean;
  data?: any;
  message?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method === 'GET') {
    return handleGet(req, res);
  } else if (req.method === 'POST') {
    return handlePost(req, res);
  } else {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
}

async function handleGet(req: NextApiRequest, res: NextApiResponse<Data>) {
  const { userId, type } = req.query;

  try {
    if (type === 'sessions') {
      const { data, error } = await supabase
        .from('pt_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('session_date', { ascending: false })
        .limit(50);

      if (error) {
        return res.status(500).json({ success: false, message: error.message });
      }

      return res.status(200).json({ success: true, data });
    }

    // Default: get reminders
    const { data, error } = await supabase
      .from('pt_reminders')
      .select('*')
      .eq('user_id', userId)
      .eq('active', true)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Get PT data error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse<Data>) {
  const { userId, exerciseName, description, frequency, sets, reps, notes } = req.body;

  if (!userId || !exerciseName) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    const { data, error } = await supabase
      .from('pt_reminders')
      .insert({
        user_id: userId,
        exercise_name: exerciseName,
        description,
        frequency,
        sets,
        reps,
        notes,
        active: true,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Create PT reminder error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
