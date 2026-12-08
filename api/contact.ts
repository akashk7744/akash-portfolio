/* Vercel function behind the Get In Touch form: POST /api/contact.

   It turns an enquiry into a designed email and sends it through Resend, so
   the message that lands in the inbox looks like the site rather than a plain
   list of fields. The Resend key is a real secret (it can send mail), so it
   lives only in the server environment as RESEND_API_KEY and never reaches the
   browser bundle.

   Without a verified domain Resend only delivers from onboarding@resend.dev to
   the address the Resend account was opened with - which is exactly the one
   inbox this form writes to, so no domain is needed. Reply-To is set to the
   sender, so hitting Reply answers them directly.

   Answers 503 when the key is missing. The form reads that as "not set up" and
   falls back to Web3Forms, so nothing breaks before the key is added. */

/* The project has no @types/node; this is the only Node global used here. */
declare const process: { env: Record<string, string | undefined> };

const INBOX = 'akashkk937@gmail.com';
const FROM = 'Portfolio enquiries <onboarding@resend.dev>';
const SITE = 'akashkhangare.vercel.app';

/* Site palette (src/index.css), dark theme. Inline everywhere: mail clients
   ignore most <style> blocks. */
const C = {
  page: '#0d0d0d',
  card: '#161412',
  line: '#2a2622',
  ink: '#f2ede4',
  muted: '#948a79',
  rust: '#c84b2f',
  quote: '#1d1a16',
};
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";

export interface Enquiry {
  name: string;
  email: string;
  project: string;
  message: string;
}

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/* One line only: a name or project type must never carry a line break into
   the subject header. */
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();

export function renderEmail(e: Enquiry, sentAt = new Date()) {
  const project = e.project || 'General enquiry';
  const firstName = e.name.split(' ')[0] || e.name;
  const when = sentAt.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const subject = `New enquiry · ${project} · ${e.name}`;
  const replyHref = `mailto:${encodeURIComponent(e.email)}?subject=${encodeURIComponent(
    `Re: your ${project.toLowerCase()} enquiry`,
  )}`;
  /* Shown as the inbox preview line, hidden in the body. */
  const preheader = oneLine(e.message).slice(0, 110);
  const message = esc(e.message).replace(/\r?\n/g, '<br>');

  const label = (text: string) =>
    `<div style="font-family:${SANS};font-size:11px;line-height:16px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};">${text}</div>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">

        <tr>
          <td style="padding:0 4px 20px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:${SANS};font-size:12px;letter-spacing:3px;text-transform:uppercase;color:${C.ink};font-weight:700;">Akash Khangare</td>
                <td align="right" style="font-family:${SANS};font-size:12px;color:${C.muted};">${esc(when)}</td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="background:${C.card};border:1px solid ${C.line};border-radius:8px;">
            <div style="height:4px;line-height:4px;font-size:0;background:${C.rust};border-radius:8px 8px 0 0;">&nbsp;</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding:36px 36px 8px;">
                  <div style="font-family:${SANS};font-size:11px;line-height:16px;letter-spacing:3px;text-transform:uppercase;color:${C.rust};font-weight:700;">New enquiry</div>
                  <div style="font-family:${SANS};font-size:30px;line-height:36px;font-weight:700;color:${C.ink};padding-top:10px;">${esc(project)}</div>
                </td>
              </tr>

              <tr>
                <td style="padding:24px 36px 0;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};border-bottom:1px solid ${C.line};">
                    <tr>
                      <td width="50%" valign="top" style="padding:18px 12px 18px 0;">
                        ${label('From')}
                        <div style="font-family:${SANS};font-size:16px;line-height:24px;color:${C.ink};padding-top:4px;">${esc(e.name)}</div>
                      </td>
                      <td width="50%" valign="top" style="padding:18px 0 18px 12px;border-left:1px solid ${C.line};">
                        ${label('Email')}
                        <div style="font-family:${SANS};font-size:16px;line-height:24px;padding-top:4px;word-break:break-all;"><a href="mailto:${esc(e.email)}" style="color:${C.ink};text-decoration:underline;text-decoration-color:${C.rust};">${esc(e.email)}</a></div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:28px 36px 0;">
                  ${label('Message')}
                  <div style="margin-top:10px;background:${C.quote};border-left:3px solid ${C.rust};border-radius:0 6px 6px 0;padding:18px 20px;font-family:${SANS};font-size:15px;line-height:24px;color:${C.ink};">${message}</div>
                </td>
              </tr>

              <tr>
                <td style="padding:32px 36px 40px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="background:${C.rust};border-radius:4px;">
                        <a href="${replyHref}" style="display:inline-block;padding:15px 28px;font-family:${SANS};font-size:13px;letter-spacing:2px;text-transform:uppercase;font-weight:700;color:#ffffff;text-decoration:none;">Reply to ${esc(firstName)} &rarr;</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <tr>
          <td style="padding:20px 4px 0;font-family:${SANS};font-size:12px;line-height:18px;color:${C.muted};">
            Sent from the Get In Touch form on <a href="https://${SITE}" style="color:${C.muted};">${SITE}</a>. Hitting Reply answers ${esc(firstName)} directly.
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>
</body>
</html>`;

  const text = [
    `New enquiry: ${project}`,
    '',
    `From:  ${e.name}`,
    `Email: ${e.email}`,
    `Sent:  ${when} IST`,
    '',
    e.message,
    '',
    `-- Sent from the Get In Touch form on ${SITE}. Reply to this email to answer ${firstName}.`,
  ].join('\n');

  return { subject, html, text };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const field = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request): Promise<Response> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return json({ success: false, message: 'The email service is not set up.' }, 503);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ success: false, message: 'That request could not be read.' }, 400);
  }

  /* Honeypot, checked here too: a bot that skips the page and posts straight
     to this endpoint is told it worked and sends nothing. */
  if (field(body.botcheck, 200)) return json({ success: true });

  const enquiry: Enquiry = {
    name: oneLine(field(body.name, 100)),
    email: field(body.email, 254),
    project: oneLine(field(body.project, 60)),
    message: field(body.message, 5000),
  };
  if (!enquiry.name || !enquiry.message || !EMAIL.test(enquiry.email)) {
    return json({ success: false, message: 'Please fill in your name, a valid email and a message.' }, 400);
  }

  const { subject, html, text } = renderEmail(enquiry);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [INBOX], reply_to: enquiry.email, subject, html, text }),
  });
  if (!res.ok) {
    console.error('Resend refused the enquiry', res.status, await res.text().catch(() => ''));
    return json({ success: false, message: 'The email service could not send it right now.' }, 502);
  }
  return json({ success: true });
}
