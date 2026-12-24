(() => {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const officialLink = (url, text) => { try { const u = new URL(url); return u.protocol === 'https:' ? `<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>` : ''; } catch { return ''; } };
  async function init() {
    const response = await fetch('./data/practical.json');
    if (!response.ok) throw new Error('Orientações indisponíveis');
    const data = await response.json();
    document.querySelector('#entry-summary').innerHTML = `<p class="fine-print">Passaporte brasileiro comum · turismo · conferência em 23/12/2026. Reconfirmar as regras oficiais antes do embarque.</p><div class="entry-grid">${data.entryRequirements.map(item => `<article class="entry-card"><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p><details><summary>Como se preparar</summary><p>${esc(item.action)}</p>${officialLink(item.officialUrl, 'Consultar fonte oficial')}${item.applyUrl?' · '+officialLink(item.applyUrl,'Solicitar no site oficial'):''}</details></article>`).join('')}</div>`;
    document.querySelector('#language-summary').innerHTML = `<div class="language-grid">${data.languages.map(item => `<p><strong>${esc(item.city)}</strong><br>${esc(item.languages.join(' / '))}<br><small>${esc(item.note)}</small></p>`).join('')}</div>`;
    const draw = () => {
      const lang = document.querySelector('#phrase-language').value;
      document.querySelector('#phrase-list').innerHTML = data.phrases.map(p => `<article class="phrase"><span>${esc(p.context)}</span><p>${esc(p.pt)}</p><strong lang="${esc(lang)}">${esc(p[lang])}</strong></article>`).join('');
    };
    document.querySelector('#phrase-language').addEventListener('change', draw); draw();
  }
  init().catch(() => { document.querySelector('#entry-summary').innerHTML = '<p>Confira os requisitos no <a href="https://www.gov.uk/eta" target="_blank" rel="noopener noreferrer">GOV.UK</a> e no <a href="https://travel-europe.europa.eu/" target="_blank" rel="noopener noreferrer">portal oficial da União Europeia</a>.</p>'; }).finally(() => window.dispatchEvent(new Event('practical:ready')));
})();
