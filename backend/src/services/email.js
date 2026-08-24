const { Resend } = require('resend');

let resend;
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
}

const sendEmail = async (to, subject, html) => {
  if (resend) {
    try {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
        to,
        subject,
        html,
      });
    } catch (error) {
      console.error('Failed to send email:', error);
    }
  } else {
    console.log(`[Email Service] Mock Email
To: ${to}
Subject: ${subject}
Body: ${html}
`);
  }
};

const sendStatusChangeEmail = async (complaint, user, oldStatus, newStatus) => {
  const subject = `Update on your complaint #${complaint.id}`;
  const html = `<p>Hi ${user.name},</p><p>Your complaint regarding "${complaint.category}" has changed status from <strong>${oldStatus}</strong> to <strong>${newStatus}</strong>.</p>`;
  await sendEmail(user.email, subject, html);
};

const sendImportantNoticeEmail = async (notice, residents) => {
  const subject = `IMPORTANT: ${notice.title}`;
  const html = `<p><strong>${notice.title}</strong></p><p>${notice.content}</p>`;
  
  for (const resident of residents) {
    await sendEmail(resident.email, subject, html);
  }
};

module.exports = {
  sendStatusChangeEmail,
  sendImportantNoticeEmail,
};
