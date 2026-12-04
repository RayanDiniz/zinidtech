import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeHtml, html, jsonLdScript, raw } from '../src/html.ts';

describe('html``', () => {
  it('escapa valores interpolados', () => {
    const evil = `<img src=x onerror="alert('x')">&`;
    assert.equal(html`<p>${evil}</p>`.value, '<p>&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;&amp;</p>');
  });

  it('não escapa duas vezes HTML já montado, e aceita listas', () => {
    const item = (t: string) => html`<li>${t}</li>`;
    assert.equal(html`<ul>${['a<', 'b'].map(item)}</ul>`.value, '<ul><li>a&lt;</li><li>b</li></ul>');
  });

  it('ignora null, undefined e booleanos; raw() é a única saída sem escape', () => {
    assert.equal(html`[${null}${undefined}${false}${true}]`.value, '[]');
    assert.equal(html`${raw('<b>')}`.value, '<b>');
  });

  it('escapeHtml cobre aspas simples e duplas', () => {
    assert.equal(escapeHtml(`"'`), '&quot;&#39;');
  });
});

describe('jsonLdScript', () => {
  it('impede que </script> feche o bloco', () => {
    const out = jsonLdScript({ name: '</script><script>alert(1)</script>' }).value;
    assert.ok(!out.includes('</script><script>'));
    assert.equal(out.match(/<\/script>/g)?.length, 1);
    const json = out.replace('<script type="application/ld+json">', '').replace('</script>', '');
    assert.equal(JSON.parse(json).name, '</script><script>alert(1)</script>');
  });

  it('escapa separadores de linha e parágrafo Unicode', () => {
    const out = jsonLdScript({ t: `a${String.fromCharCode(0x2028)}b${String.fromCharCode(0x2029)}c` }).value;
    assert.ok(!out.includes(String.fromCharCode(0x2028)));
    assert.ok(!out.includes(String.fromCharCode(0x2029)));
  });
});
