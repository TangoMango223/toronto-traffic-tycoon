const { test: base, expect } = require('@playwright/test');

// Monitor the whole context, including secondary tabs opened by save tests.
const test = base.extend({
  browserErrors: [async ({ context }, use, info) => {
    const errors = [];
    context.on('weberror', event => errors.push(event.error().stack || event.error().message));
    context.on('requestfailed', request => errors.push(request.failure().errorText + ' ' + request.url()));
    context.on('response', response => {
      if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
    });
    context.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await use();
    if (errors.length) await info.attach('browser-errors', { body: errors.join('\n'), contentType: 'text/plain' });
    expect(errors, 'Unexpected browser errors').toEqual([]);
  }, { auto: true }],
});

module.exports = { test, expect };
