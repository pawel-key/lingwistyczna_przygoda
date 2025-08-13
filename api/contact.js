// /api/contact.js
import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, topic, message, _hp } = req.body || {};
    if (_hp) return res.status(200).json({ ok: true }); // honeypot

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Brak wymaganych pól.' });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || 'false') === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const to = process.env.MAIL_TO || 'kontakt@lingwistycznaprzygoda.pl';
    const from = process.env.MAIL_FROM || 'no-reply@lingwistycznaprzygoda.pl';

    const subject = `Nowa wiadomość z formularza: ${topic || 'bez tematu'}`;
    const text =
`Imię: ${name}
Email: ${email}
Temat: ${topic || '(brak)'}
---
${message}`;

    const html =
`<p><strong>Imię:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p><strong>Temat:</strong> ${escapeHtml(topic || '(brak)')}</p>
<hr>
<p style="white-space:pre-wrap;">${escapeHtml(message)}</p>`;

    await transporter.sendMail({
      from,
      to,
      replyTo: email,   // odpowiedzi trafią do osoby piszącej
      subject,
      text,
      html
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('MAIL ERROR', err);
    return res.status(500).json({ error: 'Błąd serwera poczty.' });
  }
}

function escapeHtml(s = '') {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#039;');
}
