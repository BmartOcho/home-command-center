import type { NextApiRequest, NextApiResponse } from 'next';
import { verifyPin } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

type Data = {
  success: boolean;
  message?: string;
  userId?: string;
  userName?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { pin, userName } = req.body;

  if (!pin || !userName) {
    return res.status(400).json({ success: false, message: 'PIN and name required' });
  }

  if (!verifyPin(pin)) {
    return res.status(401).json({ success: false, message: 'Invalid PIN' });
  }

  try {
    // Get or create user in database
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('id, name, email')
      .eq('name', userName)
      .single();

    let userId = existingUser?.id;

    if (!userId) {
      const { data: newUser, error: createError } = await supabase
        .from('users')
        .insert({ name: userName, email: `${userName.toLowerCase()}@home.local` })
        .select('id')
        .single();

      if (createError) {
        return res.status(500).json({ success: false, message: 'Failed to create user' });
      }

      userId = newUser?.id;
    }

    return res.status(200).json({
      success: true,
      userId,
      userName,
    });
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
}
