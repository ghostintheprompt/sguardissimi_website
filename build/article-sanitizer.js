'use strict';

const sanitizeHtml = require('sanitize-html');

const options = {
  allowedTags: [
    'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'code', 'del', 'div',
    'em', 'figcaption', 'figure', 'h2', 'h3', 'h4', 'hr', 'i', 'img', 'li',
    'ol', 'p', 'pre', 's', 'small', 'source', 'span', 'strong', 'sub', 'sup',
    'table', 'tbody', 'td', 'th', 'thead', 'tr', 'u', 'ul', 'video'
  ],
  allowedAttributes: {
    '*': ['class'],
    a: ['href', 'title'],
    img: ['src', 'alt', 'loading', 'decoding', 'width', 'height'],
    ol: ['start'],
    source: ['src', 'type'],
    td: ['colspan', 'rowspan'],
    th: ['colspan', 'rowspan'],
    video: ['controls', 'playsinline', 'preload', 'width', 'height', 'aria-label', 'poster']
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: {
    img: ['http', 'https', 'data'],
    source: ['http', 'https'],
    video: ['http', 'https']
  },
  allowProtocolRelative: false
};

function sanitizeArticleHtml(html) {
  return sanitizeHtml(html, options);
}

module.exports = { sanitizeArticleHtml };
