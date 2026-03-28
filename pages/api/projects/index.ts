import type { NextApiRequest, NextApiResponse } from 'next';
import { supabase } from '@/lib/supabase';

type Data = {
  success: boolean;
  data?: any;
  message?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method === 'GET') {
    return handleGet(res);
  } else if (req.method === 'POST') {
    return handlePost(req, res);
  } else {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
}

async function handleGet(res: NextApiResponse<Data>) {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select(
        `
        id,
        title,
        description,
        status,
        scope,
        start_date,
        end_date,
        estimated_cost,
        created_by,
        created_at,
        updated_at
      `
      )
      .order('start_date', { ascending: true });

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Get projects error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse<Data>) {
  const { title, description, scope, startDate, endDate, estimatedCost, createdBy } = req.body;

  if (!title || !startDate || !endDate || !createdBy) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  // Check for overlapping projects
  try {
    const { data: overlapping, error: overlapError } = await supabase
      .from('projects')
      .select('id')
      .neq('status', 'cancelled')
      .lt('end_date', endDate)
      .gt('start_date', startDate);

    if (overlapError) throw overlapError;

    if (overlapping && overlapping.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: 'Project overlaps with existing project' });
    }

    const { data, error } = await supabase
      .from('projects')
      .insert({
        title,
        description,
        scope,
        start_date: startDate,
        end_date: endDate,
        estimated_cost: estimatedCost,
        created_by: createdBy,
        status: 'pending',
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    // Log the creation
    await supabase.from('project_approvals').insert({
      project_id: data.id,
      user_id: createdBy,
      action: 'created',
      notes: 'Project created',
    });

    return res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
