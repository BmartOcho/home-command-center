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
    return res.status(400).json({ success: false, message: 'Invalid project ID' });
  }

  if (req.method === 'PATCH') {
    return handlePatch(id, req, res);
  } else if (req.method === 'DELETE') {
    return handleDelete(id, req, res);
  } else {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }
}

async function handlePatch(id: string, req: NextApiRequest, res: NextApiResponse<Data>) {
  const { status, approvedBy, notes } = req.body;

  try {
    const { data, error } = await supabase
      .from('projects')
      .update({
        status,
        approved_by: approvedBy,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    // Log the action
    if (approvedBy) {
      await supabase.from('project_approvals').insert({
        project_id: id,
        user_id: approvedBy,
        action: status === 'approved' ? 'approved' : status,
        notes,
      });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Update project error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function handleDelete(id: string, req: NextApiRequest, res: NextApiResponse<Data>) {
  try {
    const { error } = await supabase.from('projects').delete().eq('id', id);

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, message: 'Project deleted' });
  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
