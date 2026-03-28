import type { NextApiRequest, NextApiResponse } from 'next';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

type Data = {
  success: boolean;
  message?: string;
  id?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse<Data>) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { to, subject, emailType, data } = req.body;

  if (!to || !subject) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    let html = '';

    // Generate HTML based on email type
    if (emailType === 'project_approval') {
      html = generateProjectApprovalEmail(data);
    } else if (emailType === 'costco_reminder') {
      html = generateCostcoReminderEmail(data);
    } else if (emailType === 'pt_reminder') {
      html = generatePTReminderEmail(data);
    } else {
      html = `<p>${data.message || 'Notification from Home Command Center'}</p>`;
    }

    const response = await resend.emails.send({
      from: 'Home Command Center <noreply@homecommandcenter.local>',
      to,
      subject,
      html,
    });

    return res.status(200).json({
      success: true,
      message: 'Email sent',
      id: response.data?.id,
    });
  } catch (error) {
    console.error('Email send error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send email' });
  }
}

function generateProjectApprovalEmail(data: any): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>Project Approval Notification</h2>
      <p><strong>Project:</strong> ${data.title}</p>
      <p><strong>Status:</strong> ${data.status}</p>
      <p><strong>Scope:</strong> ${data.scope || 'N/A'}</p>
      <p><strong>Start Date:</strong> ${data.startDate}</p>
      <p><strong>End Date:</strong> ${data.endDate}</p>
      ${data.estimatedCost ? `<p><strong>Estimated Cost:</strong> $${data.estimatedCost}</p>` : ''}
      <p>${data.notes || ''}</p>
    </div>
  `;
}

function generateCostcoReminderEmail(data: any): string {
  const itemsHtml = (data.items || [])
    .map(
      (item: any) =>
        `<li>${item.quantity}x ${item.item} ${item.notes ? `- ${item.notes}` : ''}</li>`
    )
    .join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>Costco Submission Reminder</h2>
      <p>New grocery request from Home Command Center:</p>
      <ul>${itemsHtml}</ul>
      ${data.notes ? `<p><strong>Notes:</strong> ${data.notes}</p>` : ''}
    </div>
  `;
}

function generatePTReminderEmail(data: any): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>Physical Therapy Reminder</h2>
      <p><strong>Exercise:</strong> ${data.exerciseName}</p>
      ${data.description ? `<p>${data.description}</p>` : ''}
      <p><strong>Frequency:</strong> ${data.frequency}</p>
      ${data.sets ? `<p><strong>Sets:</strong> ${data.sets}</p>` : ''}
      ${data.reps ? `<p><strong>Reps:</strong> ${data.reps}</p>` : ''}
      ${data.notes ? `<p><strong>Notes:</strong> ${data.notes}</p>` : ''}
    </div>
  `;
}
