import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

function getSecret() {
  return (
    process.env.OTP_SECRET ||
    process.env.RESEND_API_KEY ||
    process.env.BREVO_API_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    'karavali-sanchari-otp-dev-secret'
  );
}

function signPayload(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token, expectedPurpose) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || payload.purpose !== expectedPurpose || typeof payload.exp !== 'number') {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function hashOtp(email, otp) {
  return createHmac('sha256', getSecret()).update(`${email}:${otp}`).digest('hex');
}

async function sendOtpEmail(email, otp) {
  const subject = 'Karavali Sanchari - Password Reset OTP';
  const text = `Your Karavali Sanchari password reset OTP is: ${otp}\n\nThis code is valid for 10 minutes. If you did not request a password reset, please ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 12px; background: #fff7ed;">
      <h2 style="color: #ea580c; margin-top: 0;">Karavali Sanchari</h2>
      <p style="color: #374151; font-size: 14px;">Use the following 6-digit OTP to reset your password:</p>
      <div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #111827; background: #ffffff; border: 1px solid #fdba74; border-radius: 10px; padding: 14px 20px; text-align: center; margin: 20px 0;">
        ${otp}
      </div>
      <p style="color: #6b7280; font-size: 12px; margin-bottom: 0;">This OTP expires in 10 minutes.</p>
    </div>
  `;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const fromEmail = process.env.OTP_FROM_EMAIL?.trim() || 'Karavali Sanchari <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [email],
        subject,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Resend error:', res.status, errText);
      let detail = '';
      try {
        detail = JSON.parse(errText)?.message || '';
      } catch {
        detail = '';
      }
      throw new Error(detail ? `Resend error: ${detail}` : 'Failed to send OTP email via Resend.');
    }
    return true;
  }

  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    const senderEmail = process.env.OTP_FROM_EMAIL?.trim() || 'no-reply@karavalisanchari.app';
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': brevoKey,
      },
      body: JSON.stringify({
        sender: { name: 'Karavali Sanchari', email: senderEmail },
        to: [{ email }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Brevo error:', res.status, errText);
      let detail = '';
      try {
        detail = JSON.parse(errText)?.message || '';
      } catch {
        detail = '';
      }
      throw new Error(detail ? `Brevo error: ${detail}` : 'Failed to send OTP email via Brevo.');
    }
    return true;
  }

  return false;
}

async function updateSupabasePassword(email, newPassword) {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return false;
  }

  const listRes = await fetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1000`, {
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
  });

  if (!listRes.ok) {
    throw new Error('Could not look up Supabase user.');
  }

  const listData = await listRes.json();
  const users = Array.isArray(listData?.users) ? listData.users : [];
  const targetUser = users.find((u) => (u.email || '').toLowerCase() === email);

  if (!targetUser) {
    throw new Error('No account found with this email.');
  }

  const updateRes = await fetch(`${supabaseUrl}/auth/v1/admin/users/${targetUser.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
    },
    body: JSON.stringify({ password: newPassword }),
  });

  if (!updateRes.ok) {
    throw new Error('Failed to update Supabase password.');
  }

  return true;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const action = body.action;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (action === 'send') {
      const otp = String(randomInt(100000, 1000000));
      const sent = await sendOtpEmail(email, otp);

      if (!sent) {
        return res.status(503).json({
          error:
            'Email OTP service is not configured. Add RESEND_API_KEY (or BREVO_API_KEY) in Vercel Environment Variables to send OTP emails.',
        });
      }

      const otpToken = signPayload({
        purpose: 'otp',
        email,
        otpHash: hashOtp(email, otp),
        exp: Date.now() + OTP_TTL_MS,
      });

      return res.status(200).json({ ok: true, otpToken });
    }

    if (action === 'verify') {
      const otp = typeof body.otp === 'string' ? body.otp.trim() : '';
      const otpToken = body.otpToken;

      if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ error: 'Please enter the 6-digit OTP.' });
      }

      const payload = verifyToken(otpToken, 'otp');
      if (!payload || payload.email !== email) {
        return res.status(400).json({ error: 'OTP is invalid or has expired. Please request a new one.' });
      }

      const providedHash = Buffer.from(hashOtp(email, otp));
      const expectedHash = Buffer.from(payload.otpHash || '');
      if (providedHash.length !== expectedHash.length || !timingSafeEqual(providedHash, expectedHash)) {
        return res.status(400).json({ error: 'Incorrect OTP. Please check your email and try again.' });
      }

      const verifiedToken = signPayload({
        purpose: 'verified',
        email,
        exp: Date.now() + OTP_TTL_MS,
      });

      return res.status(200).json({ ok: true, verifiedToken });
    }

    if (action === 'reset') {
      const verifiedToken = body.verifiedToken;
      const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      }

      const payload = verifyToken(verifiedToken, 'verified');
      if (!payload || payload.email !== email) {
        return res.status(400).json({ error: 'OTP verification expired. Please verify your email again.' });
      }

      const updatedCloud = await updateSupabasePassword(email, newPassword);
      return res.status(200).json({ ok: true, updatedCloud });
    }

    return res.status(400).json({ error: 'Invalid action.' });
  } catch (error) {
    console.error('Reset OTP handler error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error.',
    });
  }
}
