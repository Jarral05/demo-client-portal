// What a visitor reads when the connection drops. Runs the browser code without a server.
import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, api, send, uploadFile } from '../client/src/api.js';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

const plainMessage = (error) => {
  assert.ok(error instanceof ApiError);
  assert.equal(error.status, 0);
  assert.equal(error.message, 'Connection problem. Please check your internet and try again.');
  return true;
};

test('a dropped connection gives a plain message, not "Failed to fetch"', async () => {
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  await assert.rejects(api('/auth/forgot', { method: 'POST', body: { email: 'anna@alderfinch.example' } }), plainMessage);
  await assert.rejects(uploadFile('/projects/1/files', new File(['x'], 'x.pdf')), plainMessage);
  await assert.rejects(send('/api/projects'), plainMessage);
});

test("the server's own error messages still come through", async () => {
  globalThis.fetch = async () => Response.json({ error: 'That link has expired.', field: 'token' }, { status: 400 });
  await assert.rejects(api('/auth/reset', { method: 'POST', body: {} }), { status: 400, message: 'That link has expired.', field: 'token' });
});
