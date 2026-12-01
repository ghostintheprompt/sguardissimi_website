'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { sanitizeArticleHtml } = require('../build/article-sanitizer');
const ArticleBuildSystem = require('../build/build-system');

test('preserves article gallery and video markup', () => {
  const html = sanitizeArticleHtml(
    '<div class="gallery-wrapper"><figure><img src="https://photos.sguardissimi.com/show/look.jpg" alt="Look 1" loading="lazy"><figcaption>Look 1</figcaption></figure></div>' +
    '<div class="video-wrapper"><video controls playsinline poster="/img/poster.jpg"><source src="https://video.sguardissimi.com/show.mp4" type="video/mp4"></video></div>'
  );

  assert.match(html, /class="gallery-wrapper"/);
  assert.match(html, /src="https:\/\/photos\.sguardissimi\.com\/show\/look\.jpg"/);
  assert.match(html, /<figcaption>Look 1<\/figcaption>/);
  assert.match(html, /<video controls playsinline poster="\/img\/poster\.jpg">/);
  assert.match(html, /src="https:\/\/video\.sguardissimi\.com\/show\.mp4"/);
});

test('removes executable markup, event handlers, and unsafe URLs', () => {
  const html = sanitizeArticleHtml(
    '<img src="x" onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">read</a>'
  );

  assert.doesNotMatch(html, /onerror|<script|javascript:/i);
  assert.match(html, /<img src="x" \/>/);
  assert.match(html, /<a>read<\/a>/);
});

test('escapes article metadata and emits only external scripts and handlers', () => {
  const builder = new ArticleBuildSystem();
  const html = builder.renderArticleHTML({
    title: '<script src="/unexpected.js">Title</script>',
    excerpt: '"><script src="/unexpected.js">Excerpt</script>',
    date: '2026-01-01',
    author: '<img onerror="alert(1)">',
    categories: ['high-fashion-and-culture'],
    template: 'article',
    coverOrientation: '',
    cover: '',
    gallery: []
  }, '<p>Article body</p><img src="x" onerror="alert(1)">', 'fixture');

  assert.match(html, /<title>&lt;script src=&quot;\/unexpected\.js&quot;&gt;Title&lt;\/script&gt;<\/title>/);
  assert.doesNotMatch(html, /<script src="\/unexpected\.js"|<img[^>]*\sonerror\s*=/i);
  assert.doesNotMatch(html, /<script>[\s\S]*?<\/script>/i);
  assert.match(html, /<script src="\/js\/article-page\.js" defer><\/script>/);
});
