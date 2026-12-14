import { test, expect, openSite } from './fixtures';

// The tracking calls feed the database views, so only the JSON shape (keys) is checked, not the values.
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'tracking is checked once');
});

test('session, timers and click events are sent with the expected shape', async ({ page, api }) => {
  await openSite(page);

  await expect.poll(() => api.callsTo('s.php').length, { timeout: 10_000 }).toBeGreaterThan(0);
  const session = api.callsTo('s.php')[0].body;
  expect(Object.keys(session).sort()).toEqual(['browserId', 'eventDatetime', 'metadata', 'ref', 'sessionId']);
  expect(Object.keys(session.metadata as object)).toEqual(expect.arrayContaining([
    'locationUserInfo', 'locale', 'current_session', 'browser', 'time', 'device', 'extra', 'utm',
  ]));

  await expect.poll(() => api.callsTo('t.php').length, { timeout: 15_000 }).toBeGreaterThan(0);
  const timers = api.callsTo('t.php')[0].body;
  expect(Object.keys(timers).sort()).toEqual(['eventDatetime', 'metadata', 'sessionId']);

  await page.locator('#form-send-btn').click();
  await expect.poll(() => api.callsTo('e.php').length).toBeGreaterThan(0);
  const event = api.callsTo('e.php')[0].body;
  expect(Object.keys(event).sort()).toEqual(['eventDatetime', 'metadata', 'sessionId']);
  expect(event.metadata).toEqual({ id: 'form-send-btn', type: 'click' });

  expect(new Set([session.sessionId, timers.sessionId, event.sessionId]).size).toBe(1);
});
