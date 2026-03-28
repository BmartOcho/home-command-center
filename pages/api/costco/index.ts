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
      .from('costco_submissions')
      .select('*')
      .order('submitted_at', { ascending: false })
      .limit(50);

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Get costco submissions error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

async function handlePost(req: NextApiRequest, res: NextApiResponse<Data>) {
  const { submittedBy, items, notes } = req.body;

  if (!submittedBy || !items || !Array.isArray(items)) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    // Insert submission
    const { data, error } = await supabase
      .from('costco_submissions')
      .insert({
        submitted_by: submittedBy,
        items: items,
        total_items: items.length,
        notes,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ success: false, message: error.message });
    }

    // Update item frequency
    for (const item of items) {
      await supabase
        .from('costco_items')
        .upsert({
          item_name: item.item,
          frequency: 1,
          last_submitted: new Date().toISOString(),
        })
        .eq('item_name', item.item);
    }

    return res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Submit costco error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}

// Get suggested items
export async function getSuggestedItems() {
  try {
    const { data, error } = await supabase
      .from('costco_items')
      .select('item_name, frequency')
      .order('frequency', { ascending: false })
      .limit(20);

    if (error) throw error;

    return data?.map((d) => d.item_name) || [];
  } catch (error) {
    console.error('Get suggested items error:', error);
    return [];
  }
}
