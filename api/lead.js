// POST /api/lead — backend for the life insurance callback form.
// Emails the lead to advisor Lila Vela Martinez at lilavelamartinez@gmail.com
// via FormSubmit (https://formsubmit.co), which needs no API key: the first
// submission to a new address triggers an activation email to Lila, and she
// must click the activation link in it before FormSubmit delivers later
// emails. Until then this returns email: "pending-activation" (not "sent").
// No secret is stored in this repo. If FormSubmit is unreachable, the lead
// is still saved in the visitor's browser by app.js, and the page tells the
// visitor to text/call Lila directly.
const ADVISOR_EMAIL = 'lilavelamartinez@gmail.com';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }
  body = body || {};
  const name = String(body.name || '').trim();
  const age = parseInt(body.age, 10);
  const phone = String(body.phone || '').trim();
  const note = String(body.note || '').trim();
  if (!name || !age || age < 18 || age > 100 || !phone) {
    return res.status(400).json({ ok: false, error: 'Name, an age between 18 and 100, and a phone number are required.' });
  }

  const text =
    'New life insurance callback request\n' +
    'Name: ' + name + '\n' +
    'Age: ' + age + '\n' +
    'Phone: ' + phone + '\n' +
    'Note: ' + (note || '(none)') + '\n' +
    'Submitted: ' + new Date().toISOString();

  try {
    const response = await fetch('https://formsubmit.co/ajax/' + ADVISOR_EMAIL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        name, age: String(age), phone, note,
        message: text,
        _subject: 'Life insurance callback request — ' + name + ' (age ' + age + ')',
        _template: 'table',
        _captcha: 'false',
      }),
    });
    const data = await response.json().catch(() => ({}));
    const msg = String((data && (data.message || data.success)) || '').toLowerCase();
    // FormSubmit's first-submission activation reply mentions activation.
    if (msg.includes('activat')) {
      return res.status(200).json({ ok: true, email: 'pending-activation', detail: 'FormSubmit activation required: Lila must click the activation link emailed to her before deliveries start.' });
    }
    if (response.ok) {
      return res.status(200).json({ ok: true, email: 'sent' });
    }
    return res.status(502).json({ ok: true, email: 'failed', detail: 'Email relay returned HTTP ' + response.status });
  } catch (e) {
    return res.status(502).json({ ok: true, email: 'failed', detail: 'Email relay unreachable: ' + (e && e.message ? e.message : 'network error') });
  }
};
