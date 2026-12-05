const nodemailer = require('nodemailer');

let transporter = null;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function sendNotificationEmail({ to, subject, html, text }) {
  const from = process.env.EMAIL_FROM || 'WIDELENSBY AMOL <noreply@widelensbyamol.com>';
  const recipient = to || process.env.NOTIFY_EMAIL_TO || 'widelensbyamol@gmail.com';

  if (!transporter) {
    console.log(`[Email Notification Preview] To: ${recipient} | Subject: ${subject}`);
    return { delivered: false, previewLogged: true };
  }

  try {
    const info = await transporter.sendMail({ from, to: recipient, subject, text, html });
    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email delivery failed:', err.message);
    return { delivered: false, error: err.message };
  }
}

module.exports = { sendNotificationEmail };
