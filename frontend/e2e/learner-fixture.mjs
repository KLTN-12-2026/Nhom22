import { expect, test as base } from '@playwright/test';

const mailpit = process.env.MAILPIT_URL || 'http://localhost:8025';

export async function verificationToken(request, email) {
  let token;
  await expect.poll(async () => {
    const search = await request.get(`${mailpit}/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`);
    const found = await search.json();
    if (!found.messages?.length) return false;
    const mail = await (await request.get(`${mailpit}/api/v1/message/${found.messages[0].ID}`)).json();
    token = mail.HTML.match(/token=([^"&]+)/)?.[1];
    return Boolean(token);
  }, { timeout: 30000 }).toBe(true);
  return token;
}

async function post(request, path, data) {
  const csrf = await request.get('/api/v1/auth/csrf');
  if (!csrf.ok()) throw new Error(`E2E cleanup CSRF failed (${csrf.status()})`);
  const { headerName, token } = await csrf.json();
  return request.post(`/api/v1${path}`, { headers: { [headerName]: token }, data });
}

export async function requestAccountDeletion(request, learner) {
  let login = await post(request, '/auth/login', learner);
  if (login.status() === 403 && (await login.json()).code === 'EMAIL_NOT_VERIFIED') {
    const token = await verificationToken(request, learner.email);
    const verified = await post(request, '/auth/verify-email', { token });
    if (!verified.ok()) throw new Error(`E2E cleanup could not verify ${learner.email} (${verified.status()})`);
    login = await post(request, '/auth/login', learner);
  }
  if (!login.ok()) throw new Error(`E2E cleanup could not sign in as ${learner.email} (${login.status()})`);
  const deletion = await post(request, '/me/deletion-requests', { xacNhan: learner.email, matKhau: learner.password });
  if (deletion.status() !== 202) throw new Error(`E2E cleanup could not delete ${learner.email} (${deletion.status()})`);
}

export const test = base.extend({
  trackLearner: async ({ request }, run) => {
    let learner;
    try {
      await run(account => { learner = account; });
    } finally {
      if (learner) await requestAccountDeletion(request, learner);
    }
  },
});
