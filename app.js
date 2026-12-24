(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const arr = value => Array.isArray(value) ? value : value ? [value] : [];
  const iconPaths={
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h2m4 0h2m-8 3h2"/>',
    map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
    pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    run:'<circle cx="15" cy="4" r="2"/><path d="m12 8 4 3 4 1M12 8 9 13l5 3-2 5M12 8 8 9 5 7M9 13l-4 5H2"/>',
    'check-circle':'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    x:'<path d="m6 6 12 12M6 18 18 6"/>',
    question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4M12 16h.01"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
    coffee:'<path d="M3 8h14v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8ZM17 8h2a3 3 0 1 1 0 6h-2M6 3v2M10 2v3M14 3v2"/>',
    museum:'<path d="m3 9 9-6 9 6H3ZM5 10v8m7-8v8m7-8v8M3 21h18M3 18h18"/>',
    tree:'<path d="m12 2-6 8h3l-5 7h7v5m1-20 6 8h-3l5 7h-7"/>',
    church:'<path d="M12 2v5M10 4h4M12 7l5 4v10H7V11l5-4ZM7 13l-4 3v5h4m10-8 4 3v5h-4M10 21v-5h4v5"/>',
    bed:'<path d="M3 18v3m18-3v3M3 10v8h18v-8H3ZM5 10V4h14v6M5 7h5v3m4-3h5"/>',
    plane:'<path d="m22 2-7 20-4-9L2 9l20-7ZM11 13 22 2"/>',
    train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 10h14M9 3v7M7 21l2-3m8 3-2-3M8 14h.01m8 0h.01"/>',
    route:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v6a4 4 0 0 0 4 4h4m4 0V9a4 4 0 0 0-4-4h-4"/>',
    snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M3 14l4 1-1 4m12-14-1 4 4 1"/>',
    sparkles:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3ZM20 2v4m-2-2h4"/>',
    heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>'
  };
  const icon=(name,cls='')=>`<svg class="ui-icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name]||iconPaths.pin}</svg>`;
  let visuals={cities:{}};
  function photoMeta(id){return visuals.cities?.[id]||{src:`assets/images/${id}.jpg`,alt:`Arquitetura e ambiente de ${cityName(id)}`};}
  function cityPhoto(id,cls='city-photo',decorative=true){const m=photoMeta(id);return `<img class="${cls}" src="${escape(m.src||`assets/images/${id}.jpg`)}" alt="${decorative?'':escape(m.alt||cityName(id))}" width="900" height="600" loading="lazy" decoding="async">`;}
  function attractionPhoto(a){const m=visuals.attractions?.[a.id];return m?.src?`<div class="attraction-photo"><img src="${escape(m.src)}" alt="${escape(m.alt||a.title)}" width="1200" height="800" loading="lazy" decoding="async"><span>Photographie de référence</span></div>`.replace('Photographie de référence','Imagem de referência'):'';}
  function decorateIcons(){ $$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon)); }
  function categoryIcon(a){return a.category==='museum'?'museum':a.category==='church'?'church':/park|garden/.test(a.category||'')?'tree':a.category==='market'?'coffee':'pin';}
  function syncCityChips(){const value=$('#day-city').value;$$('[data-city-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cityFilter===value)));}
  function renderCityExplorer(){
    $('#trip-strip').innerHTML=`<div class="destination-heading"><div><p class="eyebrow">O PRÓXIMO CAPÍTULO</p><h2>Por onde vamos?</h2></div><button class="view-all" type="button" data-city-filter="all" aria-pressed="true">${icon('map')}Viagem completa</button></div><div class="city-track">${data.cities.map(c=>`<button type="button" class="city-chip" data-city-filter="${escape(c.id)}" aria-pressed="false">${cityPhoto(c.id)}<span class="city-chip-shade"></span><span class="city-chip-content"><strong>${escape(c.name)}</strong><span>${escape(date(c.stay?.checkIn))}${c.stay?.checkOut?' – '+escape(date(c.stay.checkOut)):''}</span></span><span class="city-chip-check">${icon('check')}</span></button>`).join('')}</div>`;
  }
  function renderPhotoCredits(){
    const records=[...Object.entries(visuals.cities||{}).map(([id,m])=>({title:cityName(id),m})),...Object.entries(visuals.attractions||{}).map(([id,m])=>({title:itemMap.get(id)?.title||m.alt||id,m}))];
    $('#photo-credits-list').innerHTML=`<p class="credits-note">${escape(visuals.displayNote||'Fotografias de contexto dos lugares; não representam o hotel nem o clima na data da viagem.')}</p>`+records.map(({title,m})=>`<p><strong>${escape(title)}</strong><br>${escape(m.credit||'Crédito na fonte')}${m.sourceUrl?' · '+link(m.sourceUrl,'Fonte'):''}${m.licenseUrl?' · '+link(m.licenseUrl,m.license||'Licença'):m.license?' · '+escape(m.license):''}</p>`).join('');
    const paris=photoMeta('paris'),hero=$('#hero-image');hero.src=paris.src||'assets/images/paris.jpg';hero.alt=paris.alt||'Arquitetura de Paris';
  }
  function setupScrollspy(){
    if(!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(entries=>{entries.filter(e=>e.isIntersecting).forEach(e=>{let id=e.target.id;if(id==='dias'&&$('#running-only').checked)id='corridas';$$('.mobile-nav a').forEach(a=>{const active=a.dataset.mobileSection===id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});$$('.main-nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${id}`));});},{rootMargin:'-10% 0px -65% 0px',threshold:0});
    ['dias','cidades','revisao','preparativos','fontes'].forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el);});
  }
  const labels = {vale:'Concordo', pular:'Não concordo', talvez:'Talvez'};
  const recommendationLabels={vale:'Vale a pena',pular:'Eu deixaria de fora',talvez:'Opcional'};
  const verdict = value => ({'vale-a-pena':'vale','pode-pular':'pular','skip':'pular','worth':'vale','maybe':'talvez'}[value] || value || 'talvez');
  const cityMap = new Map(), itemMap = new Map();
  const DRAFT_KEY = 'eurotour-2027-review-drafts-v1';
  let drafts = {}, data = null, shared = [], toastTimer;
  const IMPORT_KEY = 'eurotour-2027-imported-reviews-v1';
  try { shared = JSON.parse(localStorage.getItem(IMPORT_KEY) || '[]'); } catch (_) {}
  try { drafts = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}'); } catch (_) {}
  function safeUrl(raw) { if(typeof raw !== 'string' || !raw.trim()) return ''; try { const u = new URL(raw, location.href); return ['http:','https:'].includes(u.protocol) ? u.href : ''; } catch (_) { return ''; } }
  const link = (url, label, cls = '') => safeUrl(url) ? `<a class="${escape(cls)}" href="${escape(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${escape(label)}<span class="sr-only"> (abre em outra aba)</span></a>` : '';
  function date(raw, options = {day:'2-digit',month:'short'}) { if(!raw) return ''; const d = new Date(`${String(raw).slice(0,10)}T12:00:00`); return Number.isNaN(d.getTime()) ? String(raw) : new Intl.DateTimeFormat('pt-BR',options).format(d); }
  const cityName = id => cityMap.get(id)?.name || id || '';
  const isTransfer = day => ['transfer','return','travel','flight','arrival','departure','deslocamento','voo','chegada','partida'].some(k => String(day.kind || '').toLowerCase().includes(k));
  function showToast(message) { const box=$('#toast'); box.textContent=message; box.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>box.hidden=true,6500); }
  function persistDrafts() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts)); } catch (_) {} renderReviewSummary(); }
  function currencyLabel(cost) {
    if (!cost) return 'Confira na fonte oficial';
    if (typeof cost === 'string') return cost;
    if (cost.kind === 'free' || cost.kind === 'gratuito' || cost.perCouple === 0) return 'Gratuito';
    const amount = cost.perCouple;
    if (amount === null || amount === undefined || amount === '') return cost.note || cost.label || 'Preço a conferir';
    const value = Array.isArray(amount) ? amount.join('–') : typeof amount === 'object' ? `${amount.min ?? ''}–${amount.max ?? ''}` : amount;
    return `${cost.currency || ''} ${value} para o casal${cost.kind === 'estimate' || cost.kind === 'estimativa' ? ' · estimativa' : cost.kind === 'reference' ? ' · referência' : ''}`.trim();
  }
  function sourceLinks(urls, label = 'Fonte oficial') { return arr(urls).map((source,index)=>link(typeof source==='string'?source:source.url,index ? `${label} ${index+1}`:label)).join(''); }
  function itemReviews(id) { return shared.filter(r => r.itemId === id); }
  function normalizeReviews(raw) {
    let records = Array.isArray(raw) ? raw : raw?.reviews || raw?.items || [];
    if (!Array.isArray(records)) records=Object.entries(records).flatMap(([id,rows])=>arr(rows).map(r=>({...r,itemId:r.itemId||id})));
    return records.filter(r=>r&&typeof r==='object').map(r=>({
      ...r, itemId:r.itemId||r.attractionId||r.id,
      verdict:verdict(r.verdict||r.status||r.recommendation),
      comment:r.comment||r.body||'',
      reviewer:typeof r.author==='object'?(r.author.login||r.author.name):r.reviewer||r.author||r.authorLogin||'Revisor',
      date:r.updatedAt||r.createdAt||r.date||'', url:r.url||r.issueUrl||r.html_url||''
    })).filter(r=>r.itemId&&labels[r.verdict]);
  }
  function savedReviewHtml(review, includeTitle=false) {
    const item=itemMap.get(review.itemId);
    return `<article class="saved-review">${includeTitle?`<h4>${escape(review.itemTitle||item?.title||review.itemId)}</h4>`:''}<span class="badge ${escape(review.verdict)}">${labels[review.verdict]}</span>${review.proposal?`<p class="review-proposal">Proposta: ${escape(review.proposal)}</p>`:''}${review.comment?`<p>${escape(review.comment)}</p>`:''}<p class="review-by"><strong>${escape(review.reviewer)}</strong>${review.date?` · ${escape(date(String(review.date).slice(0,10)))}`:''} · arquivo importado</p>${review.fileName?`<p class="review-by">Origem: ${escape(review.fileName)}</p>`:''}</article>`;
  }
  function reviewStatusHtml(id) { const list=itemReviews(id); return list.length ? `<span class="review-status confirmed">${list.length} ${list.length>1?'avaliações importadas':'avaliação importada'}</span>` : '<span class="review-status">Aguardando revisão de Israel</span>'; }
  function proposalFor(id) {
    if(id.startsWith('day-'))return 'Avaliar o conjunto de passeios e a organização desta data.';
    const item=itemMap.get(id);
    if(item?.inactive)return 'Atividade retirada da proposta atual.';
    const day=data?.days.find(d=>[...arr(d.mainIds),...arr(d.optionalIds),...arr(d.excludedIds)].includes(id));
    if(day?.excludedIds?.includes(id))return 'Deixar esta visita de fora do roteiro.';
    if(day?.optionalIds?.includes(id))return 'Manter como alternativa opcional para esta data.';
    return 'Incluir neste passeio da data indicada.';
  }
  function reviewFormHtml(id, title) {
    const d=drafts[id]||{};
    return `<form class="review-form compact-review" data-review-id="${escape(id)}" data-title="${escape(title)}" data-proposal="${escape(proposalFor(id))}"><fieldset class="verdict-options"><legend>Israel, ${id.startsWith('day-')?'este dia':'este passeio'} faz sentido?</legend>${Object.entries(labels).map(([key,label])=>`<button class="verdict-choice" type="button" data-verdict="${key}" aria-pressed="${d.verdict===key}">${icon(key==='vale'?'check':key==='pular'?'x':'question')}<span>${label}</span></button>`).join('')}</fieldset><p class="form-status" role="status">${d.verdict?'Escolha guardada neste aparelho.':''}</p></form>`;
  }
  function refreshInlineReviews() {
    $$('[data-saved-for]').forEach(el=>el.innerHTML=itemReviews(el.dataset.savedFor).map(r=>savedReviewHtml(r)).join(''));
    $$('[data-status-for]').forEach(el=>el.innerHTML=reviewStatusHtml(el.dataset.statusFor));
    renderReviewSummary();
  }
  function renderReviewSummary() {
    const summary=$('#review-summary'); if(!summary)return;
    const reviewed=new Set(shared.map(r=>r.itemId));
    const pending=Object.values(drafts).filter(d=>d.verdict).length;
    summary.innerHTML=`<span><strong>${reviewed.size}</strong> itens com avaliação importada</span><span><strong>${Math.max(0,[...itemMap.values()].filter(item=>!item.inactive).length-[...reviewed].filter(id=>!itemMap.get(id)?.inactive).length)}</strong> aguardando revisão importada</span><span><strong>${pending}</strong> rascunhos neste aparelho</span>`;
    const root=$('#shared-reviews');
    if(root)root.innerHTML=shared.length?shared.map(r=>savedReviewHtml(r,true)).join(''):'<p class="empty">Nenhum arquivo importado. Israel pode revisar, exportar o JSON e enviar ao Maicon. O arquivo importado aparecerá aqui; não há sincronização online.</p>';
    let batch=$('#batch-review-box');
    if(!batch){batch=document.createElement('div');batch.id='batch-review-box';batch.className='batch-review-box';$('#review-connection')?.after(batch);}
    batch.innerHTML=pending?`<p><strong>${pending} ${pending>1?'avaliações':'avaliação'} neste aparelho.</strong> Revise vários dias e lugares antes de gerar um único relatório.</p><button class="button button-dark" id="submit-review-batch" type="button">Preparar relatório (${pending})</button><p class="fine-print">Este site não envia avaliações pela internet. Para compartilhar, envie o arquivo exportado ou o PDF.</p>`:'';
  }
  function renderCities() {
    $('#cities-list').innerHTML=data.cities.map(city=>{
      const stay=city.stay||{},hotel=city.hotel||{},breakfast=hotel.breakfastIncluded ?? city.breakfastIncluded ?? data.meta.breakfastIncluded;
      return `<article class="city-card" id="cidade-${escape(city.id)}"><div class="city-cover">${cityPhoto(city.id)}<span class="city-photo-caption">${icon('pin')}Imagem da cidade</span><span class="country-tag">${escape(city.country||'')}</span></div><div class="city-card-content"><div class="city-card-title"><h3>${escape(city.name)}</h3>${stay.nights?`<span class="night-tag">${stay.nights} noites</span>`:''}</div><p class="city-dates">${icon('calendar')}${escape(date(stay.checkIn))} a ${escape(date(stay.checkOut))}</p><div class="hotel-line"><span class="hotel-label">${icon('bed')}Nossa base</span><strong>${escape(hotel.name||'Hotel a confirmar')}</strong>${hotel.address?`<span class="hotel-address">${escape(hotel.address)}</span>`:''}${breakfast===true?`<span class="hotel-breakfast">${icon('coffee')}Café da manhã incluído</span>`:typeof breakfast==='string'?`<span class="hotel-breakfast">${icon('coffee')}${escape(breakfast)}</span>`:'<span>Café da manhã: conferir na reserva</span>'}${hotel.mapsUrl?link(hotel.mapsUrl,'Ver base no mapa','text-link'):''}</div><details class="city-notes"><summary>Como aproveitar esta cidade${icon('plus')}</summary>${city.why||city.note?`<p>${escape(city.why||city.note)}</p>`:''}${city.gettingAroundNote?`<p>${escape(city.gettingAroundNote)}</p>`:''}${city.mealNote?`<p>${escape(city.mealNote)}</p>`:''}${hotel.checkInPolicy||hotel.checkOutPolicy?`<p class="fine-print">${escape([hotel.checkInPolicy,hotel.checkOutPolicy].filter(Boolean).join(' '))}</p>`:''}</details></div></article>`;
    }).join('');
  }
  function dayAttractions(ids, day, placement='main') {
    const essentials=$('#essential-only').checked;
    return arr(ids).map(id=>itemMap.get(id)).filter(Boolean).filter(a=>!essentials||a.requiredByUser||verdict(a.recommendationInitial)==='vale').map(a=>{
      const v=verdict(a.recommendationInitial),role=placement==='main'?'Passeio deste dia':placement==='excluded'?'Eu deixaria de fora':'Alternativa para esta data';
      const booking=a.bookingNote||(a.requiresBooking?'Reservar ingresso oficial se escolher esta visita.':'Normalmente sem reserva; conferir condições atuais.');
      return `<article class="attraction dated-attraction ${escape(placement)}" id="lugar-${escape(a.id)}">${attractionPhoto(a)}<div class="attraction-top"><p class="attraction-location">${escape(date(day.date))} · ${escape(cityName(a.cityId))} · ${role}</p><h3><span class="attraction-icon">${icon(categoryIcon(a))}</span><span>${escape(a.title)}</span></h3><div class="attraction-tags">${a.requiredByUser?'<span class="badge essential">Prioridade confirmada por vocês</span>':`<span class="badge ${escape(v)}">Sugestão inicial: ${recommendationLabels[v]}</span>`}${a.suggestedDuration?`<span class="badge">${escape(a.suggestedDuration)}</span>`:''}</div><p class="attraction-blurb">${escape(a.why||'Uma opção para conhecer com calma.')}</p>${a.relaxedPlan?`<p>${escape(a.relaxedPlan)}</p>`:''}</div><details><summary>Como visitar, custo e avaliação</summary><div class="attraction-detail"><dl class="detail-list">${a.winter?`<div><dt>No inverno</dt><dd>${escape(a.winter)}</dd></div>`:''}<div><dt>Quanto custa</dt><dd>${escape(currencyLabel(a.approxCost))}${a.costNote?`<br>${escape(a.costNote)}`:''}</dd></div><div><dt>Ingresso e reserva</dt><dd>${escape(booking)}</dd></div></dl><div class="attraction-links">${link(a.mapsUrl,'Abrir Maps','button button-outline')}${link(a.hotelDirectionsUrl,'Caminho do hotel','button button-outline')}${a.bookingUrl?link(a.bookingUrl,'Ingresso / site oficial','button button-outline'):arr(a.sourceUrls).length?link(a.sourceUrls[0],'Site oficial','button button-outline'):''}</div><div data-status-for="${escape(a.id)}">${reviewStatusHtml(a.id)}</div><div data-saved-for="${escape(a.id)}">${itemReviews(a.id).map(r=>savedReviewHtml(r)).join('')}</div></div></details>${reviewFormHtml(a.id,`${date(day.date)} · ${a.title}`)}</article>`;
    }).join('');
  }
  function runningHtml(run) {
    if(!run)return '';
    const light=run.daylight||{};
    return `<article class="running-card dated-running" id="corrida-${escape(run.id)}"><p class="block-label">${escape(date(run.date))} · ${escape(cityName(run.cityId))} · antes do café no hotel</p><h3><span class="running-icon">${icon('run')}</span>${escape(run.startTime||'08:00')} · corrida da manhã</h3><p><strong>${escape(run.route)}</strong></p><p>${escape(run.morningPlan||'Sair do hotel por volta de 08h, correr no ritmo habitual e voltar para o café da manhã. Confirmar o horário do bufê na recepção.')}</p>${light.civilDawn&&light.sunrise?`<p class="daylight-note">Primeira claridade civil: aproximadamente ${escape(light.civilDawn)} · nascer do sol: ${escape(light.sunrise)} (horários locais).</p>`:''}<details><summary>Percurso, claridade e cuidados com o piso</summary>${run.suggestedDuration?`<p>${escape(run.suggestedDuration)}</p>`:''}${run.why?`<p>${escape(run.why)}</p>`:''}${run.note?`<p>${escape(run.note)}</p>`:''}${run.surface?`<p><strong>Piso:</strong> ${escape(run.surface)}</p>`:''}${run.winter?`<p>${escape(run.winter)}</p>`:''}${light.note?`<p>${escape(light.note)}</p>`:''}<div class="day-links">${link(run.mapsUrl,'Ver percurso no mapa')}${link(run.hotelDirectionsUrl,'Caminho do hotel')}${light.sourceUrl?link(light.sourceUrl,'Horários do sol'):''}</div></details><p class="fine-print">Antes do café em todos os casos. Se o piso estiver escorregadio ou faltar tempo no dia de viagem, encurtar ou pular, sem transferir o treino para depois dos passeios.</p></article>`;
  }
  function transportHtml(items) {
    return arr(items).map(t=>typeof t==='string'?`<p>${escape(t)}</p>`:`<div class="day-block"><p class="block-label">${icon(t.mode==='flight'?'plane':'train')}Deslocamento${t.mode?` · ${escape(t.mode)}`:''}</p><p>${escape(t.label||t.title||t.route||[t.from,t.to].filter(Boolean).join(' → '))}</p>${t.note?`<p>${escape(t.note)}</p>`:''}${t.departure||t.arrival?`<p>${escape([t.operator,t.service].filter(Boolean).join(' · '))}${t.operator||t.service?' · ':''}${escape([t.departure?`Saída ${t.departure}`:'',t.arrival?`Chegada ${t.arrival}${t.arrival_date&&t.arrival_date!==t.date?' ('+date(t.arrival_date)+')':''}`:''].filter(Boolean).join(' · '))} · horários locais</p>`:''}${t.url?link(t.url,'Conferir transporte'):''}</div>`).join('');
  }
  function renderDays() {
    const filter=$('#day-city').value,query=$('#day-search').value.toLocaleLowerCase('pt-BR').trim(),runningOnly=$('#running-only').checked;
    const list=data.days.filter(d=>{
      if(filter!=='all'){const stay=cityMap.get(filter)?.stay||{};if(d.cityId!==filter&&!(stay.checkIn&&stay.checkOut&&d.date>=stay.checkIn&&d.date<=stay.checkOut))return false;}
      if(runningOnly&&!d.runningId)return false;
      const names=[...arr(d.mainIds),...arr(d.optionalIds),...arr(d.excludedIds)].map(id=>itemMap.get(id)?.title||'').join(' ');
      return !query||[d.label,d.note,d.date,cityName(d.cityId),names,d.runningId?'corrida treino manhã':''].join(' ').toLocaleLowerCase('pt-BR').includes(query);
    });
    $('#days-list').innerHTML=list.map(day=>{
      const transfer=isTransfer(day),id=`day-${day.date}`,run=data.running.find(r=>r.id===day.runningId);
      const main=transfer?'':dayAttractions(day.mainIds,day);
      const optional=transfer||!$('#show-optionals').checked?'':dayAttractions(day.optionalIds,day,'optional');
      const excluded=transfer||!$('#show-optionals').checked?'':dayAttractions(day.excludedIds,day,'excluded');
      return `<details class="day ${transfer?'transfer-day':''}" id="dia-${escape(day.date)}"><summary><div class="day-cover">${cityPhoto(day.cityId,'day-thumb')}<time class="day-date" datetime="${escape(day.date)}"><strong>${escape(date(day.date,{day:'2-digit'}))}</strong><span>${escape(date(day.date,{month:'short'}))}</span></time></div><div class="day-summary-copy"><span class="day-city">${icon(transfer?'train':'pin')}${escape(cityName(day.cityId))}<span class="weekday">${escape(date(day.date,{weekday:'short'}))}</span></span><span class="day-title">${escape(day.label||'Um dia para aproveitar com calma')}</span>${day.walking?.stops?.length?`<span class="day-route-preview">${escape(arr(day.walking.stops).join(' · '))}</span>`:''}<div class="day-summary-badges"><span class="badge ${transfer?'transfer':''}">${transfer?'Deslocamento · dia livre':'Sem pressa'}</span>${run?`<span class="badge">Corrida ${escape(run.startTime||'08:00')} · antes do café</span>`:''}${day.date==='2027-02-06'?'<span class="badge essential">Dia de celebrar</span>':''}</div></div><span class="day-open-icon"><span class="show-closed">${icon('plus')}</span><span class="show-open">${icon('minus')}</span></span></summary><div class="day-body">${day.note?`<p class="day-intro">${escape(day.note)}</p>`:''}${transportHtml(day.transport)}${day.walking?`<aside class="day-route"><h4>${icon('route')}O passeio por esta região</h4><ul class="route-stops">${arr(day.walking.stops).map(stop=>`<li>${escape(stop)}</li>`).join('')}</ul>${day.walking.distance?`<p><strong>A pé:</strong> ${escape(day.walking.distance)}</p>`:''}${day.walking.transport?`<p><strong>Do hotel e volta:</strong> ${escape(day.walking.transport)}</p>`:''}${day.walking.note?`<p>${escape(day.walking.note)}</p>`:''}</aside>`:''}${runningHtml(run)}${run?'<p class="breakfast-note">Depois do treino: café da manhã no hotel onde passaram a noite. Conferir o horário do bufê; os passeios começam depois, com calma.</p>':!transfer?'<p class="breakfast-note">Começar o dia com café da manhã no hotel, sem pressa para sair.</p>':''}${main}${optional}${excluded}${day.cafePause?`<aside class="cafe-pause"><strong>${icon('coffee')}Pausa sem compromisso</strong><p>${escape(typeof day.cafePause==='string'?day.cafePause:[day.cafePause.name,day.cafePause.note].filter(Boolean).join(' · '))}</p></aside>`:''}<p class="relaxed-note ${transfer?'transfer-note':''}">${transfer?'Este dia não tem passeio programado. Depois de chegar, sair só se houver disposição.':'Este é um roteiro sugestivo para esta data. Pausas, refeições e mudar de ideia fazem parte do dia.'}</p><div data-status-for="${escape(id)}">${reviewStatusHtml(id)}</div><div data-saved-for="${escape(id)}">${itemReviews(id).map(r=>savedReviewHtml(r)).join('')}</div>${reviewFormHtml(id,`${date(day.date)} · ${day.label||cityName(day.cityId)}`)}</div></details>`;
    }).join('');
    $('#day-count').textContent=`${list.length} datas no roteiro${runningOnly?' com treino pela manhã':''}`;
    $('#days-empty').hidden=list.length>0;syncCityChips();
  }
  function renderSources() {
    $('#sources-list').innerHTML=data.sources.map(s=>`<article class="source-item">${link(s.url,s.title||s.label||'Fonte oficial')}${s.note?`<p>${escape(s.note)}</p>`:''}${s.checkedAt?`<p>Consultado em ${escape(date(String(s.checkedAt).slice(0,10),{day:'2-digit',month:'2-digit',year:'numeric'}))}</p>`:''}</article>`).join('');
    $('#updated-note').textContent=data.meta.updated?`Conteúdo atualizado em ${date(String(data.meta.updated).slice(0,10),{day:'2-digit',month:'2-digit',year:'numeric'})}. Sugestões aguardam revisão quando indicado.`:'Sugestões sujeitas a revisão. Consulte sempre as informações oficiais.';
  }
  function render() {
    data.cities.forEach(c=>cityMap.set(c.id,c));
    data.attractions.forEach(a=>itemMap.set(a.id,a));
    arr(data.retiredItems).forEach(a=>itemMap.set(a.id,a));
    data.days.forEach(d=>itemMap.set(`day-${d.date}`,{...d,id:`day-${d.date}`,title:`${date(d.date)} · ${d.label||cityName(d.cityId)}`}));
    const options=data.cities.map(c=>`<option value="${escape(c.id)}">${escape(c.name)}</option>`).join('');
    $('#day-city').insertAdjacentHTML('beforeend',options);
    const meta=data.meta;
    if(meta.startDate&&meta.endDate)$('#trip-dates').textContent=`${date(meta.europeArrival||meta.startDate,{day:'numeric',month:'long'})} a ${date(meta.endDate,{day:'numeric',month:'long',year:'numeric'})}`;
    renderCityExplorer();renderDays();renderCities();renderSources();renderReviewSummary();renderPhotoCredits();decorateIcons();setupScrollspy();
    const europeDays=data.days.filter(d=>d.date>=(meta.europeArrival||'2027-01-13')).length;
    $('#hero-facts').innerHTML=`<span><strong>${europeDays}</strong> dias na Europa</span><span><strong>${data.cities.length}</strong> destinos</span><span><strong>${meta.nights||data.cities.reduce((n,c)=>n+(c.stay?.nights||0),0)}</strong> noites</span>`;
    $('#loading').hidden=true;$('#app-content').hidden=false;
    handleHash();
  }
  function draftFromForm(form) {
    const selected=$('.verdict-choice[aria-pressed=true]',form);
    return {attractionId:form.dataset.reviewId,itemTitle:form.dataset.title,verdict:selected?.dataset.verdict||'',comment:'',reviewer:'Israel',proposal:form.dataset.proposal,reviewedAt:new Date().toISOString()};
  }
  function saveFormDraft(form) {
    const d=draftFromForm(form);drafts[d.attractionId]=d;persistDrafts();$('.form-status',form).textContent='Escolha guardada neste aparelho.';return d;
  }
  function reviewRecords() {
    return Object.values(drafts).filter(d=>d.verdict).map(d=>({itemId:d.attractionId,itemTitle:d.itemTitle,verdict:d.verdict,comment:d.comment||'',reviewer:d.reviewer||'Israel',proposal:d.proposal||proposalFor(d.attractionId),reviewedAt:d.reviewedAt||new Date().toISOString(),origin:'Escolha neste aparelho'}));
  }
  function assertComplete(records) {
    if(!records.length){showToast('Marque Concordo, Não concordo ou Talvez em pelo menos um dia ou passeio.');return false;}return true;
  }
  function exportReviews() {
    const reviews=reviewRecords();
    if(!assertComplete(reviews))return;
    const payload={type:'eurotour-review',schemaVersion:1,itineraryRevision:data.meta.planningRevision,exportedAt:new Date().toISOString(),trip:'Europa 2027',reviews:reviews.map(({origin,...r})=>r)};
    const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=`revisao-eurotour-2027-${new Date().toISOString().slice(0,10)}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    showToast('Arquivo preparado. Envie o JSON ao Maicon para ele importar a revisão.');
  }
  function openReviewReport() {
    const own=reviewRecords();
    if(own.length&&!assertComplete(own))return;
    const imported=shared.map(r=>({...r,origin:`Arquivo importado: ${r.fileName||'revisão'}`,reviewedAt:r.reviewedAt||r.date||''}));
    const reviews=[...own,...imported];
    if(!reviews.length){showToast('Ainda não há avaliações para o relatório.');return;}
    const grouped=new Map();reviews.forEach(r=>{const key=r.reviewer||'Revisor informado no arquivo';if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(r);});
    $('#review-report-content').innerHTML=`<p class="eyebrow">EUROPA 2027 · REVISÃO DO ROTEIRO</p><h2 id="review-report-title">Um olhar sobre a viagem.</h2><p>Relatório gerado em ${escape(new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeStyle:'short'}).format(new Date()))}. ${reviews.length} ${reviews.length>1?'avaliações':'avaliação'}.</p><p class="report-note">Avaliações registradas neste aparelho e/ou importadas de arquivo. Este relatório não foi enviado nem publicado automaticamente.</p>${[...grouped].map(([name,rows])=>`<section class="report-group"><h3>Revisão de ${escape(name)}</h3>${rows.map(r=>`<article class="report-item"><div><span class="badge ${escape(r.verdict)}">${labels[r.verdict]}</span><h4>${escape(r.itemTitle||itemMap.get(r.itemId)?.title||r.itemId)}</h4></div>${r.proposal?`<p>Proposta: ${escape(r.proposal)}</p>`:''}${r.comment?`<p>${escape(r.comment)}</p>`:''}<p class="fine-print">${escape(r.origin)}${r.reviewedAt?` · ${escape(new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date(r.reviewedAt)))}`:''}</p></article>`).join('')}</section>`).join('')}`;
    const dialog=$('#review-report');if(!dialog.open)dialog.showModal();
  }
  function downloadReviewHtml() {
    const content=$('#review-report-content').innerHTML;
    if(!content)return;
    const html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Revisão Eurotour 2027</title><style>body{font:16px/1.6 system-ui,sans-serif;color:#112e45;max-width:850px;margin:40px auto;padding:0 22px}h2{font-size:2rem}h3{margin-top:32px}.report-item{padding:20px 0;border-bottom:1px solid #ddd;break-inside:avoid}.badge{padding:4px 8px;background:#eaf5ef;border-radius:5px;font-weight:600}.pular,.talvez{background:#fff0e7}.fine-print,.report-note{color:#657681;font-size:14px}p{white-space:pre-wrap;overflow-wrap:anywhere}@media print{body{margin:0}}</style><body>'+content+'</body></html>';
    const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='relatorio-revisao-eurotour-2027.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function validateImport(raw,fileName) {
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.type!=='eurotour-review'||raw.schemaVersion!==1||!Array.isArray(raw.reviews)||raw.reviews.length<1||raw.reviews.length>200)throw new Error('O arquivo precisa conter entre 1 e 200 avaliações.');
    const importedAt=new Date().toISOString();
    return raw.reviews.map((r,index)=>{
      if(!r||typeof r!=='object'||Array.isArray(r))throw new Error(`Avaliação ${index+1} inválida.`);
      const id=r.itemId||r.attractionId;
      if(typeof id!=='string'||id.length>160||!itemMap.has(id))throw new Error(`O item da avaliação ${index+1} não existe neste roteiro.`);
      if(!['vale','talvez','pular'].includes(r.verdict))throw new Error(`A avaliação ${index+1} precisa usar Vale, Talvez ou Pular.`);
      if(typeof r.reviewer!=='string'||!r.reviewer.trim()||r.reviewer.length>80)throw new Error(`Nome inválido na avaliação ${index+1} (máximo 80 caracteres).`);
      if(r.comment!==undefined&&(typeof r.comment!=='string'||r.comment.length>2000))throw new Error(`Comentário inválido na avaliação ${index+1} (máximo 2.000 caracteres).`);
      if(r.itemTitle!==undefined&&(typeof r.itemTitle!=='string'||r.itemTitle.length>300))throw new Error(`Título inválido na avaliação ${index+1}.`);
      if(r.proposal!==undefined&&(typeof r.proposal!=='string'||r.proposal.length>300))throw new Error(`Proposta inválida na avaliação ${index+1}.`);
      const when=r.reviewedAt||raw.exportedAt||importedAt;
      if(typeof when!=='string'||when.length>40||!/^\d{4}-\d{2}-\d{2}T/.test(when)||Number.isNaN(Date.parse(when)))throw new Error(`Data inválida na avaliação ${index+1}.`);
      return {itemId:id,itemTitle:r.itemTitle||itemMap.get(id).title,proposal:r.proposal||proposalFor(id),verdict:r.verdict,reviewer:r.reviewer.trim(),comment:r.comment||'',reviewedAt:when,date:when,fileName,importedAt};
    });
  }
  async function importReviews(file) {
    if(!file)return;
    try{
      if(file.size>1024*1024)throw new Error('O arquivo deve ter no máximo 1 MB.');
      const records=validateImport(JSON.parse(await file.text()),file.name);
      const keys=new Set(shared.map(r=>`${r.itemId}|${r.reviewer}|${r.reviewedAt}|${r.comment}`));
      shared.push(...records.filter(r=>!keys.has(`${r.itemId}|${r.reviewer}|${r.reviewedAt}|${r.comment}`)));
      try{localStorage.setItem(IMPORT_KEY,JSON.stringify(shared));}catch(_){}
      refreshInlineReviews();
      $('#review-connection').textContent=`Arquivo “${file.name}” importado neste aparelho em ${new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date())}. Não há sincronização online.`;
      showToast(`${records.length} avaliações lidas do arquivo. Confira a seção de arquivos importados.`);
    }catch(error){showToast(`Não foi possível importar: ${error.message||'JSON inválido.'}`);}
    finally{$('#import-review-file').value='';}
  }
  function focusItem(id) {
    const day=id.startsWith('day-')?data.days.find(d=>d.date===id.slice(4)):data.days.find(d=>[...arr(d.mainIds),...arr(d.optionalIds),...arr(d.excludedIds)].includes(id)||d.runningId===id);
    if(!day)return;
    $('#day-city').value='all';$('#day-search').value='';$('#running-only').checked=false;$('#show-optionals').checked=true;$('#essential-only').checked=false;renderDays();
    const dayElement=document.getElementById(`dia-${day.date}`);if(dayElement)dayElement.open=true;
    const item=id.startsWith('day-')?dayElement:document.getElementById(`lugar-${id}`)||document.getElementById(`corrida-${id}`);
    const details=item?.querySelector('details');if(details)details.open=true;
    (item||dayElement)?.scrollIntoView({block:'start',behavior:'instant'});
  }
  function handleHash() {
    const hash=decodeURIComponent(location.hash.slice(1));
    if(hash.startsWith('dia/'))focusItem(`day-${hash.slice(4)}`);
    else if(hash.startsWith('lugar/'))focusItem(hash.slice(6));
    else if(hash.startsWith('corrida/'))focusItem(hash.slice(8));
    else if(hash==='corridas'){$('#running-only').checked=true;renderDays();$('#dias').scrollIntoView({block:'start'});}
    else if(hash==='lugares')$('#dias').scrollIntoView({block:'start'});
    else if(hash)document.getElementById(hash)?.scrollIntoView({block:'start'});
  }
  document.addEventListener('click',event=>{
    const mobileLink=event.target.closest('.mobile-nav a');
    if(mobileLink&&['dias','corridas'].includes(mobileLink.dataset.mobileSection)){
      $('#running-only').checked=mobileLink.dataset.mobileSection==='corridas';$('#day-city').value='all';$('#day-search').value='';renderDays();
      $$('.mobile-nav a').forEach(a=>a.classList.toggle('active',a===mobileLink));
    }
    const cityChoice=event.target.closest('[data-city-filter]');
    if(cityChoice){$('#day-city').value=cityChoice.dataset.cityFilter;$('#day-search').value='';$('#running-only').checked=false;renderDays();$('#dias').scrollIntoView({block:'start',behavior:'instant'});}
    const choice=event.target.closest('.verdict-choice');
    if(choice){const form=choice.closest('form');$$('.verdict-choice',form).forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));saveFormDraft(form);}
    if(event.target.closest('#submit-review-batch'))openReviewReport();
  });
  document.addEventListener('submit',event=>{if(event.target.matches('.review-form'))event.preventDefault();});
  $('#day-city').addEventListener('change',renderDays);$('#show-optionals').addEventListener('change',renderDays);$('#essential-only').addEventListener('change',renderDays);
  $('#day-search').addEventListener('input',renderDays);$('#running-only').addEventListener('change',renderDays);
  $('#nav-running').addEventListener('click',()=>{$('#running-only').checked=true;$('#day-city').value='all';$('#day-search').value='';renderDays();});
  $('#download-review-html').addEventListener('click',downloadReviewHtml);
  $('#review-report-button').addEventListener('click',openReviewReport);
  $('#export-reviews').addEventListener('click',exportReviews);
  $('#import-reviews').addEventListener('click',()=>$('#import-review-file').click());
  $('#import-review-file').addEventListener('change',event=>importReviews(event.target.files[0]));
  $('#close-review-report').addEventListener('click',()=>$('#review-report').close());
  $('#print-review-report').addEventListener('click',()=>{document.body.classList.add('print-review-only');window.print();});
  window.addEventListener('hashchange',handleHash);
  window.addEventListener('practical:ready',()=>{if(data&&location.hash)handleHash();});
  window.addEventListener('beforeprint',()=>{if(!document.body.classList.contains('print-review-only'))$$('details').forEach(d=>{d.dataset.wasOpen=String(d.open);d.open=true;});});
  window.addEventListener('afterprint',()=>{document.body.classList.remove('print-review-only');$$('details[data-was-open]').forEach(d=>{d.open=d.dataset.wasOpen==='true';delete d.dataset.wasOpen;});});
  window.EurotourApp={getDrafts:()=>Object.values(drafts),getData:()=>data,focusItem,exportReviews,openReviewReport,validateImport};
  async function init(){try{const response=await fetch('./data/itinerary.json?v=20261223-3');if(!response.ok)throw new Error(`HTTP ${response.status}`);const raw=await response.json();try{const vr=await fetch('./data/visuals.json?v=20261223-3');if(vr.ok)visuals=await vr.json();}catch(_){}data={...raw,meta:raw.meta||{},cities:arr(raw.cities),days:arr(raw.days),attractions:arr(raw.attractions),running:arr(raw.running),sources:arr(raw.sources)};if(!data.days.length)throw new Error('No itinerary days');render();refreshInlineReviews();}catch(error){$('#loading').classList.add('error');$('#loading').innerHTML='Não foi possível carregar o roteiro. <button class="button button-outline" onclick="location.reload()" type="button">Tentar novamente</button>';console.error('Itinerary load failed:',error);}}
  init();
})();
