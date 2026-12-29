// The contact form's back end: kcrz.dev is static, so its form posts here, and this Worker mails
// the message through Resend. Reply-To is the visitor, so answering the mail answers them.
// Secrets: RESEND_API_KEY (sending only) and CONTACT_TO (where the messages go).
const SITE = 'https://kcrz.dev';
const FROM = 'kcrz.dev <contact@bunderhost.kcrz.dev>';
const TOPICS = { gig: 'Gig', consultation: 'Consultation' };

const reply = (status, body) =>
	Response.json(body, { status, headers: { 'Access-Control-Allow-Origin': SITE, Vary: 'Origin' } });

export default {
	async fetch(request, env) {
		if (request.method === 'GET') return Response.redirect(`${SITE}/#contact`, 302);
		if (request.method !== 'POST') return reply(405, { error: 'method' });
		if (request.headers.get('Origin') !== SITE) return reply(403, { error: 'origin' });
		if (Number(request.headers.get('Content-Length') ?? Infinity) > 40_000) {
			return reply(413, { error: 'too_long' });
		}

		const { success } = await env.LIMIT.limit({
			key: request.headers.get('CF-Connecting-IP') ?? 'unknown',
		});
		if (!success) return reply(429, { error: 'too_many' });

		const form = await request.formData().catch(() => null);
		const field = (name) => String(form?.get(name) ?? '').trim();
		// People never see this field; bots fill it in and are told all went well.
		if (field('website')) return reply(200, { ok: true });

		const email = field('email');
		const message = field('message');
		const topic = TOPICS[field('topic')];
		if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) || email.length > 254) {
			return reply(400, { error: 'email' });
		}
		if (!topic) return reply(400, { error: 'topic' });
		if (!message || message.length > 5000) return reply(400, { error: 'message' });

		const sent = await fetch('https://api.resend.com/emails', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${env.RESEND_API_KEY}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				from: FROM,
				to: [env.CONTACT_TO],
				reply_to: email,
				subject: `${topic}: ${email}`,
				text: `${message}\n\n--\n${topic} request from ${email}, sent with the form on kcrz.dev`,
			}),
		}).catch(() => null);
		if (!sent?.ok) {
			console.error('resend', sent?.status, await sent?.text().catch(() => ''));
			return reply(502, { error: 'delivery' });
		}
		return reply(200, { ok: true });
	},
};
