import { expect } from '@esm-bundle/chai';
import sinon from 'sinon';

// loadLCPImage runs on import: each case sets up the page, then imports a fresh copy.
async function firstImageAfterLoad(html, { wide }) {
  document.body.innerHTML = `<header></header><main>${html}</main>`;
  const { matchMedia } = window;
  const stub = sinon.stub(window, 'matchMedia').callsFake((query) => (
    query === '(width >= 1024px)' ? { matches: wide } : matchMedia.call(window, query)
  ));
  try {
    await import(`../../blog/scripts/scripts.js?lcp=${Math.random()}`);
  } finally {
    stub.restore();
  }
  return document.querySelector('img');
}

// A 1x1 GIF, so loading it right away fetches nothing.
const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const SUMMARY = '<div><div class="blog-ai-summary"><div><div><p>Takeaways</p></div>'
  + `<div><picture><img loading="lazy" src="${GIF}"></picture></div></div></div></div>`;
const PICTURE = `<div><p><picture><img loading="lazy" src="${GIF}"></picture></p></div>`;

describe('LCP image', () => {
  it('keeps the AI summary picture lazy below 1024px, where it is hidden', async () => {
    const img = await firstImageAfterLoad(SUMMARY, { wide: false });
    expect(img.getAttribute('loading')).to.equal('lazy');
  });

  it('loads the AI summary picture right away from 1024px', async () => {
    const img = await firstImageAfterLoad(SUMMARY, { wide: true });
    expect(img.hasAttribute('loading')).to.be.false;
  });

  it('loads any other first picture right away at every width', async () => {
    const img = await firstImageAfterLoad(PICTURE, { wide: false });
    expect(img.hasAttribute('loading')).to.be.false;
  });
});
