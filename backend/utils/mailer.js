const nodemailer = require('nodemailer');

let transporter;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.EMAIL_HOST;
  const port = parseInt(process.env.EMAIL_PORT || '587', 10);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!host || !user || !pass) {
    // Fallback: log-only mailer to avoid crashing if SMTP is not configured
    transporter = {
      sendMail: async (options) => {
        console.log('[Mailer disabled] Would send email:', {
          to: options.to,
          subject: options.subject,
          text: options.text,
          html: options.html
        });
        return { messageId: 'dev-log-only' };
      }
    };
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  return transporter;
}

async function sendEmail({ to, subject, text, html, from }) {
  const fallbackFrom = process.env.EMAIL_USER || 'no-reply@internship-connect.local';
  const mailFrom = from || process.env.EMAIL_FROM || fallbackFrom;
  const tx = getTransporter();
  return tx.sendMail({ from: mailFrom, to, subject, text, html });
}

module.exports = { sendEmail };








