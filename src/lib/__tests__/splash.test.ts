// @vitest-environment jsdom
import page from '../../../index.html?raw';
import { endSplash } from '../splash';

const splash = () => document.getElementById('splash');
let finish = () => {};

beforeEach(() => {
  document.body.innerHTML = page.slice(page.indexOf('<body>') + 6, page.indexOf('</body>')).replace(/<script[^]*?<\/script>/g, '');
  // jsdom plays no animations: one stands in for all of them.
  const finished = new Promise<void>((resolve) => (finish = resolve));
  splash()!.getAnimations = () => [{ finished }] as unknown as Animation[];
});

it('stays until it has played, then goes away', async () => {
  endSplash();
  await Promise.resolve();
  expect(splash()!.classList.contains('leave')).toBe(false);
  finish();
  await vi.waitFor(() => expect(splash()).toBeNull());
});

it.each([['a tap', () => splash()!.click()], ['a key', () => dispatchEvent(new KeyboardEvent('keydown'))]])('%s lifts it at once', (_, skip) => {
  endSplash();
  skip();
  expect(splash()!.classList.contains('leave')).toBe(true);
});
