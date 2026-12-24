(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const arr = value => Array.isArray(value) ? value : value ? [value] : [];
  const labels = {vale:'Vale a pena', talvez:'Talvez', pular:'Pode pular'};
  const verdict = value => ({'vale-a-pena':'vale','pode-pular':'pular','skip':'pular','worth':'vale','maybe':'talvez'}[value] || value || 'talvez');
  const cityMap = new Map(), itemMap = new Map();
  const DRAFT_KEY = 'eurotour-2027-review-drafts-v1';
  let drafts = {}, data = null, shared = [], toastTimer, reviewerName = '';
  try { reviewerName = localStorage.getItem('eurotour-2027-reviewer-name') || ''; } catch (_) {}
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
    return `<article class="saved-review">${includeTitle?`<h4>${escape(item?.title||review.itemTitle||review.itemId)}</h4>`:''}<span class="badge ${escape(review.verdict)}">${labels[review.verdict]}</span>${review.comment?`<p>${escape(review.comment)}</p>`:''}<p class="review-by"><strong>${escape(review.reviewer)}</strong>${review.date?` · ${escape(date(String(review.date).slice(0,10)))}`:''} · arquivo importado</p>${review.fileName?`<p class="review-by">Origem: ${escape(review.fileName)}</p>`:''}</article>`;
  }
  function reviewStatusHtml(id) { const list=itemReviews(id); return list.length ? `<span class="review-status confirmed">${list.length} ${list.length>1?'avaliações importadas':'avaliação importada'}</span>` : '<span class="review-status">Aguardando revisão de Israel</span>'; }
  function reviewFormHtml(id, title) {
    const d=drafts[id]||{};
    return `<form class="review-form" data-review-id="${escape(id)}" data-title="${escape(title)}"><h4>Seu olhar sobre ${id.startsWith('day-')?'este dia':'este lugar'}</h4><p class="form-note">Rascunho guardado apenas neste aparelho. Para compartilhar com Maicon, exporte a revisão ou gere o relatório PDF.</p><fieldset class="verdict-options"><legend>O que você recomenda?</legend>${Object.entries(labels).map(([key,label])=>`<button class="verdict-choice" type="button" data-verdict="${key}" aria-pressed="${d.verdict===key}">${label}</button>`).join('')}</fieldset><label class="field"><span>Seu nome</span><input name="reviewer" type="text" autocomplete="name" maxlength="80" placeholder="Como quer assinar a avaliação" value="${escape(d.reviewer||reviewerName||'')}" required></label><label class="field"><span>Comentário</span><textarea name="comment" rows="3" maxlength="2000" placeholder="Vale a visita no inverno? Mudaria o dia, o tempo ou a ordem?">${escape(d.comment||'')}</textarea></label><button class="button button-dark" type="submit">Guardar avaliação neste aparelho</button><p class="form-status" role="status">${d.verdict||d.comment?'Rascunho neste aparelho. Exporte ou gere o PDF para compartilhar.':''}</p></form>`;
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
    summary.innerHTML=`<span><strong>${reviewed.size}</strong> itens com avaliação importada</span><span><strong>${Math.max(0,itemMap.size-reviewed.size)}</strong> aguardando revisão importada</span><span><strong>${pending}</strong> rascunhos neste aparelho</span>`;
    const root=$('#shared-reviews');
    if(root)root.innerHTML=shared.length?shared.map(r=>savedReviewHtml(r,true)).join(''):'<p class="empty">Nenhum arquivo importado. Israel pode revisar, exportar o JSON e enviar ao Maicon. O arquivo importado aparecerá aqui; não há sincronização online.</p>';
    let batch=$('#batch-review-box');
    if(!batch){batch=document.createElement('div');batch.id='batch-review-box';batch.className='batch-review-box';$('#review-connection')?.after(batch);}
    batch.innerHTML=pending?`<p><strong>${pending} ${pending>1?'avaliações':'avaliação'} neste aparelho.</strong> Revise vários dias e lugares antes de gerar um único relatório.</p><button class="button button-dark" id="submit-review-batch" type="button">Preparar relatório (${pending})</button><p class="fine-print">Este site não envia avaliações pela internet. Para compartilhar, envie o arquivo exportado ou o PDF.</p>`:'';
  }
  function renderCities() {
    $('#cities-list').innerHTML=data.cities.map(city=>{
      const stay=city.stay||{},hotel=city.hotel||{};
      const breakfast=hotel.breakfastIncluded ?? city.breakfastIncluded ?? data.meta.breakfastIncluded;
      return `<article class="city-card" id="cidade-${escape(city.id)}"><p class="eyebrow">${escape(city.country||'')}</p><h3>${escape(city.name)}</h3><p class="city-dates">${escape(date(stay.checkIn))} a ${escape(date(stay.checkOut))}${stay.nights?` · ${stay.nights} noites`:''}</p>${city.why||city.note?`<p>${escape(city.why||city.note)}</p>`:''}${city.gettingAroundNote?`<p>${escape(city.gettingAroundNote)}</p>`:''}${city.mealNote?`<p>${escape(city.mealNote)}</p>`:''}${arr(city.mealSuggestions).length?`<details class="meal-suggestions"><summary>Ideias para comer</summary>${arr(city.mealSuggestions).map(m=>`<p><strong>${escape(m.name)}</strong>${m.note?`<br>${escape(m.note)}`:''}<br>${link(m.mapsUrl,'Ver no mapa')}${m.sourceUrl?' · '+link(m.sourceUrl,'Site oficial'):''}</p>`).join('')}</details>`:''}<div class="hotel-line"><span>Nossa base</span><strong>${escape(hotel.name||'Hotel a confirmar')}</strong>${hotel.address?`<span>${escape(hotel.address)}</span>`:''}${breakfast===true?'<span class="hotel-breakfast">Café da manhã incluído</span>':typeof breakfast==='string'?`<span class="hotel-breakfast">${escape(breakfast)}</span>`:'<span>Café da manhã: conferir na reserva</span>'}${hotel.checkInPolicy||hotel.checkOutPolicy?`<p class="fine-print">${escape([hotel.checkInPolicy,hotel.checkOutPolicy].filter(Boolean).join(' '))}</p>`:''}${hotel.mapsUrl?link(hotel.mapsUrl,'Ver hotel no mapa','text-link'):''}</div></article>`;
    }).join('');
  }
  function dayAttractions(ids, optional=false) {
    const essentials=$('#essential-only').checked;
    return arr(ids).map(id=>itemMap.get(id)).filter(Boolean).filter(a=>!essentials||verdict(a.recommendationInitial)==='vale').map(a=>`<div class="day-block ${optional?'optional':''}"><p class="block-label">${optional?'Se der vontade':'Ideia principal'}${a.neighborhood?` · ${escape(a.neighborhood)}`:''}</p><h4><a href="#lugar/${encodeURIComponent(a.id)}">${escape(a.title)}</a></h4>${a.why?`<p>${escape(a.why)}</p>`:''}<div class="day-links">${a.mapsUrl?link(a.mapsUrl,'Ver no mapa'):''}<a href="#lugar/${encodeURIComponent(a.id)}">Detalhes e revisão</a></div></div>`).join('');
  }
  function transportHtml(items) {
    return arr(items).map(t=>typeof t==='string'?`<p>${escape(t)}</p>`:`<div class="day-block"><p class="block-label">Deslocamento${t.mode?` · ${escape(t.mode)}`:''}</p><p>${escape(t.label||t.title||t.route||[t.from,t.to].filter(Boolean).join(' → '))}</p>${t.note?`<p>${escape(t.note)}</p>`:''}${t.departure||t.arrival?`<p>${escape([t.operator,t.service].filter(Boolean).join(' · '))}${t.operator||t.service?' · ':''}${escape([t.departure?`Saída ${t.departure}`:'',t.arrival?`Chegada ${t.arrival}${t.arrival_date&&t.arrival_date!==t.date?' ('+date(t.arrival_date)+')':''}`:''].filter(Boolean).join(' · '))} · horários locais</p>`:''}${t.url?link(t.url,'Conferir transporte'):''}</div>`).join('');
  }
  function renderDays() {
    const filter=$('#day-city').value;
    const list=data.days.filter(d=>filter==='all'||d.cityId===filter);
    $('#days-list').innerHTML=list.map(day=>{
      const d=new Date(`${day.date}T12:00:00`), transfer=isTransfer(day), id=`day-${day.date}`;
      const run=data.running.find(r=>r.id===day.runningId);
      const main=transfer?'':dayAttractions(day.mainIds);
      const optional=transfer||!$('#show-optionals').checked?'':dayAttractions(day.optionalIds,true);
      return `<details class="day ${transfer?'transfer-day':''}" id="dia-${escape(day.date)}"><summary><time class="day-date" datetime="${escape(day.date)}"><strong>${escape(date(day.date,{day:'2-digit',month:'short'}))}</strong><span>${escape(date(day.date,{weekday:'short'}))}</span></time><div><span class="day-city">${escape(cityName(day.cityId))}</span><span class="day-title">${escape(day.label||'Um dia para aproveitar com calma')}</span><div class="day-summary-badges"><span class="badge ${transfer?'transfer':''}">${transfer?'Deslocamento · dia livre':'Sem pressa'}</span>${run?'<span class="badge">Treino opcional</span>':''}${day.date==='2027-02-06'?'<span class="badge essential">Dia de celebrar</span>':''}</div></div></summary><div class="day-body">${day.note?`<p class="day-intro">${escape(day.note)}</p>`:''}${transportHtml(day.transport)}${main}${optional}${run?`<div class="day-block optional"><p class="block-label">Corrida opcional · com luz do dia</p><p>${escape(run.route||run.title||'Treino leve, se houver disposição')}</p><div class="day-links"><a href="#corrida/${encodeURIComponent(run.id)}">Ver percurso e cuidados com o piso</a></div></div>`:''}<p class="relaxed-note ${transfer?'transfer-note':''}">${transfer?'Este dia não tem passeio obrigatório. Depois de chegar, sair só se houver disposição.':'Um passeio principal basta. Pausas, refeições e voltas sem destino fazem parte do dia.'}</p><div data-status-for="${escape(id)}">${reviewStatusHtml(id)}</div><div data-saved-for="${escape(id)}">${itemReviews(id).map(r=>savedReviewHtml(r)).join('')}</div>${reviewFormHtml(id,`${date(day.date)} · ${day.label||cityName(day.cityId)}`)}</div></details>`;
    }).join('');
    $('#day-count').textContent=filter==='all'?`${list.filter(d=>d.date>=(data.meta.europeArrival||'2027-01-13')).length} dias na Europa + saída em 12 jan`:`${list.length} dias no programa desta cidade`;
    $('#days-empty').hidden=list.length>0;
  }
  function renderAttractions() {
    const query=$('#attraction-search').value.toLocaleLowerCase('pt-BR').trim(),city=$('#attraction-city').value,rec=$('#attraction-verdict').value;
    const list=data.attractions.filter(a=>(city==='all'||a.cityId===city)&&(rec==='all'||verdict(a.recommendationInitial)===rec)&&(!query||[a.title,a.neighborhood,a.why,cityName(a.cityId)].join(' ').toLocaleLowerCase('pt-BR').includes(query)));
    $('#attraction-count').textContent=`${list.length} lugar${list.length!==1?'es':''} para explorar`;
    $('#attractions-list').innerHTML=list.map(a=>{
      const v=verdict(a.recommendationInitial),booking=typeof a.requiresBooking==='string'?a.requiresBooking:a.requiresBooking?'Recomendado reservar com antecedência':'Normalmente sem reserva; conferir condições atuais';
      return `<article class="attraction" id="lugar-${escape(a.id)}"><div class="attraction-top"><p class="attraction-location">${escape(cityName(a.cityId))}${a.neighborhood?` · ${escape(a.neighborhood)}`:''}</p><h3>${escape(a.title)}</h3><div class="attraction-tags"><span class="badge ${escape(v)}">Indicação inicial: ${labels[v]||'Talvez'}</span>${a.suggestedDuration?`<span class="badge">${escape(a.suggestedDuration)}</span>`:''}</div><p class="attraction-blurb">${escape(a.why||'Uma opção para conhecer no seu ritmo.')}</p></div><details><summary>Detalhes e revisão</summary><div class="attraction-detail"><dl class="detail-list">${a.winter?`<div><dt>No inverno</dt><dd>${escape(a.winter)}</dd></div>`:''}<div><dt>Quanto custa</dt><dd>${escape(currencyLabel(a.approxCost))}${a.costNote?`<br>${escape(a.costNote)}`:''}</dd></div><div><dt>Reserva</dt><dd>${escape(a.bookingNote||booking)}</dd></div></dl><div class="attraction-links">${link(a.mapsUrl,'Abrir Maps','button button-outline')}${link(a.hotelDirectionsUrl,'Caminho do hotel','button button-outline')}${a.bookingUrl?link(a.bookingUrl,'Reserva oficial','button button-outline'):arr(a.sourceUrls).length?link((a.requiresBooking&&arr(a.sourceUrls).find(u=>/ticket|entradas|billet|booking|reserv|shop/i.test(typeof u==='string'?u:u.url)))|| (typeof a.sourceUrls[0]==='string'?a.sourceUrls[0]:a.sourceUrls[0].url),a.requiresBooking?'Reserva / site oficial':'Site oficial','button button-outline'):''}</div><div data-status-for="${escape(a.id)}">${reviewStatusHtml(a.id)}</div><div data-saved-for="${escape(a.id)}">${itemReviews(a.id).map(r=>savedReviewHtml(r)).join('')}</div>${reviewFormHtml(a.id,a.title)}</div></details></article>`;
    }).join('');
    $('#attractions-empty').hidden=list.length>0;
  }
  function renderRunning() {
    $('#running-list').innerHTML=data.running.map(r=>`<article class="running-card" id="corrida-${escape(r.id)}"><p class="running-distance">${escape(cityName(r.cityId))} · ${escape(date(r.date,{weekday:'short',day:'2-digit',month:'short'}))}${r.distanceKm?` · ${escape(r.distanceKm)} km`:''}</p><h3>${escape(r.route||r.title||'Uma corrida leve pela cidade')}</h3>${r.suggestedDuration?`<p>${escape(r.suggestedDuration)}</p>`:''}${r.why?`<p>${escape(r.why)}</p>`:''}${r.note?`<p>${escape(r.note)}</p>`:''}${r.surface?`<p><strong>Piso:</strong> ${escape(r.surface)}</p>`:''}${r.winter?`<p>${escape(r.winter)}</p>`:''}<p class="fine-print">${r.optional===false?'Prova já inscrita.':'Opcional: priorizar descanso e passeio quando fizer mais sentido.'}</p><div class="day-links">${link(r.mapsUrl,'Ver percurso no mapa','text-link')}${link(r.hotelDirectionsUrl,'Caminho do hotel','text-link')}</div></article>`).join('')||'<p class="empty">Os percursos aparecerão aqui quando estiverem definidos.</p>';
  }
  function renderSources() {
    $('#sources-list').innerHTML=data.sources.map(s=>`<article class="source-item">${link(s.url,s.title||s.label||'Fonte oficial')}${s.note?`<p>${escape(s.note)}</p>`:''}${s.checkedAt?`<p>Consultado em ${escape(date(String(s.checkedAt).slice(0,10),{day:'2-digit',month:'2-digit',year:'numeric'}))}</p>`:''}</article>`).join('');
    $('#updated-note').textContent=data.meta.updated?`Conteúdo atualizado em ${date(String(data.meta.updated).slice(0,10),{day:'2-digit',month:'2-digit',year:'numeric'})}. Sugestões aguardam revisão quando indicado.`:'Sugestões sujeitas a revisão. Consulte sempre as informações oficiais.';
  }
  function render() {
    data.cities.forEach(c=>cityMap.set(c.id,c));
    data.attractions.forEach(a=>itemMap.set(a.id,a));
    data.days.forEach(d=>itemMap.set(`day-${d.date}`,{...d,id:`day-${d.date}`,title:`${date(d.date)} · ${d.label||cityName(d.cityId)}`}));
    const options=data.cities.map(c=>`<option value="${escape(c.id)}">${escape(c.name)}</option>`).join('');
    $('#day-city').insertAdjacentHTML('beforeend',options);$('#attraction-city').insertAdjacentHTML('beforeend',options);
    const meta=data.meta;
    if(meta.startDate&&meta.endDate)$('#trip-dates').textContent=`${date(meta.europeArrival||meta.startDate,{day:'numeric',month:'long'})} a ${date(meta.endDate,{day:'numeric',month:'long',year:'numeric'})}`;
    $('#trip-strip').innerHTML=data.cities.map(c=>`<span><strong>${escape(c.name)}</strong>${c.stay?.nights?`<small>${c.stay.nights} noites</small>`:''}</span>`).join('');
    renderDays();renderCities();renderAttractions();renderRunning();renderSources();renderReviewSummary();
    $('#loading').hidden=true;$('#app-content').hidden=false;
    handleHash();
  }
  function draftFromForm(form) {
    const id=form.dataset.reviewId, selected=$('.verdict-choice[aria-pressed=true]',form);
    return {attractionId:id,itemTitle:form.dataset.title,verdict:selected?.dataset.verdict||'',comment:form.elements.comment.value.trim(),reviewer:form.elements.reviewer.value.trim()||reviewerName};
  }
  function saveFormDraft(form) { const d=draftFromForm(form); drafts[d.attractionId]=d;persistDrafts(); $('.form-status',form).textContent='Rascunho neste aparelho. Exporte ou gere o PDF para compartilhar.';return d; }
  function submitReview(form) {
    const detail=saveFormDraft(form),status=$('.form-status',form);
    if(!detail.verdict){status.textContent='Escolha Vale, Talvez ou Pular antes de guardar.';return;}
    if(!detail.reviewer){status.textContent='Preencha seu nome para assinar a avaliação.';form.elements.reviewer.focus();return;}
    drafts[detail.attractionId]={...detail,reviewedAt:new Date().toISOString()};persistDrafts();
    status.textContent='Avaliação guardada neste aparelho. Exporte o arquivo ou gere o relatório para compartilhar.';
    showToast('Guardado neste aparelho. Use o relatório ou o arquivo para compartilhar.');
  }
  function reviewRecords() {
    return Object.values(drafts).filter(d=>d.verdict).map(d=>({itemId:d.attractionId,itemTitle:d.itemTitle,verdict:d.verdict,comment:d.comment||'',reviewer:d.reviewer||reviewerName||'',reviewedAt:d.reviewedAt||new Date().toISOString(),origin:'Rascunho neste aparelho'}));
  }
  function assertComplete(records) {
    if(!records.length){showToast('Marque Vale, Talvez ou Pular em pelo menos um dia ou lugar.');return false;}
    const missing=records.find(r=>!r.reviewer?.trim());
    if(missing){showToast('Preencha o nome de quem revisou antes de preparar o arquivo.');focusItem(missing.itemId);return false;}
    return true;
  }
  function exportReviews() {
    const reviews=reviewRecords();
    if(!assertComplete(reviews))return;
    const payload={type:'eurotour-review',schemaVersion:1,exportedAt:new Date().toISOString(),trip:'Europa 2027',reviews:reviews.map(({origin,...r})=>r)};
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
    $('#review-report-content').innerHTML=`<p class="eyebrow">EUROPA 2027 · REVISÃO DO ROTEIRO</p><h2 id="review-report-title">Um olhar sobre a viagem.</h2><p>Relatório gerado em ${escape(new Intl.DateTimeFormat('pt-BR',{dateStyle:'long',timeStyle:'short'}).format(new Date()))}. ${reviews.length} ${reviews.length>1?'avaliações':'avaliação'}.</p><p class="report-note">Avaliações registradas neste aparelho e/ou importadas de arquivo. Este relatório não foi enviado nem publicado automaticamente.</p>${[...grouped].map(([name,rows])=>`<section class="report-group"><h3>Revisão de ${escape(name)}</h3>${rows.map(r=>`<article class="report-item"><div><span class="badge ${escape(r.verdict)}">${labels[r.verdict]}</span><h4>${escape(itemMap.get(r.itemId)?.title||r.itemTitle||r.itemId)}</h4></div>${r.comment?`<p>${escape(r.comment)}</p>`:'<p>Sem comentário adicional.</p>'}<p class="fine-print">${escape(r.origin)}${r.reviewedAt?` · ${escape(new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date(r.reviewedAt)))}`:''}</p></article>`).join('')}</section>`).join('')}`;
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
      const when=r.reviewedAt||raw.exportedAt||importedAt;
      if(typeof when!=='string'||when.length>40||!/^\d{4}-\d{2}-\d{2}T/.test(when)||Number.isNaN(Date.parse(when)))throw new Error(`Data inválida na avaliação ${index+1}.`);
      return {itemId:id,itemTitle:itemMap.get(id).title,verdict:r.verdict,reviewer:r.reviewer.trim(),comment:r.comment||'',reviewedAt:when,date:when,fileName,importedAt};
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
    if(id.startsWith('day-')){const d=id.slice(4);$('#day-city').value='all';renderDays();const el=document.getElementById(`dia-${d}`);if(el){el.open=true;el.scrollIntoView({block:'start'});}return;}
    $('#attraction-search').value='';$('#attraction-city').value='all';$('#attraction-verdict').value='all';renderAttractions();const el=document.getElementById(`lugar-${id}`);if(el){$('details',el).open=true;el.scrollIntoView({block:'start'});}
  }
  function handleHash() {
    const hash=decodeURIComponent(location.hash.slice(1));
    if(hash.startsWith('dia/'))focusItem(`day-${hash.slice(4)}`);
    else if(hash.startsWith('lugar/'))focusItem(hash.slice(6));
    else if(hash.startsWith('corrida/'))document.getElementById(`corrida-${hash.slice(8)}`)?.scrollIntoView({block:'start'});
    else if(hash)document.getElementById(hash)?.scrollIntoView({block:'start'});
  }
  document.addEventListener('click',event=>{
    const choice=event.target.closest('.verdict-choice');
    if(choice){const form=choice.closest('form');$$('.verdict-choice',form).forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));saveFormDraft(form);}
    if(event.target.closest('#submit-review-batch'))openReviewReport();
  });
  document.addEventListener('input',event=>{const form=event.target.closest('.review-form');if(form)saveFormDraft(form);});
  document.addEventListener('submit',event=>{if(event.target.matches('.review-form')){event.preventDefault();submitReview(event.target);}});
  $('#day-city').addEventListener('change',renderDays);$('#show-optionals').addEventListener('change',renderDays);$('#essential-only').addEventListener('change',renderDays);
  $('#attraction-search').addEventListener('input',renderAttractions);$('#attraction-city').addEventListener('change',renderAttractions);$('#attraction-verdict').addEventListener('change',renderAttractions);
  $('#reviewer-name').value=reviewerName;
  $('#reviewer-name').addEventListener('input',event=>{reviewerName=event.target.value.trim();try{localStorage.setItem('eurotour-2027-reviewer-name',reviewerName);}catch(_){}$$('.review-form input[name=reviewer]').forEach(input=>{if(!input.value.trim())input.value=reviewerName;});});
  $('#download-review-html').addEventListener('click',downloadReviewHtml);
  $('#review-report-button').addEventListener('click',openReviewReport);
  $('#export-reviews').addEventListener('click',exportReviews);
  $('#import-reviews').addEventListener('click',()=>$('#import-review-file').click());
  $('#import-review-file').addEventListener('change',event=>importReviews(event.target.files[0]));
  $('#close-review-report').addEventListener('click',()=>$('#review-report').close());
  $('#print-review-report').addEventListener('click',()=>{document.body.classList.add('print-review-only');window.print();});
  window.addEventListener('hashchange',handleHash);
  window.addEventListener('beforeprint',()=>{if(!document.body.classList.contains('print-review-only'))$$('details').forEach(d=>{d.dataset.wasOpen=String(d.open);d.open=true;});});
  window.addEventListener('afterprint',()=>{document.body.classList.remove('print-review-only');$$('details[data-was-open]').forEach(d=>{d.open=d.dataset.wasOpen==='true';delete d.dataset.wasOpen;});});
  window.EurotourApp={getDrafts:()=>Object.values(drafts),getData:()=>data,focusItem,exportReviews,openReviewReport,validateImport};
  async function init(){try{const response=await fetch('./data/itinerary.json');if(!response.ok)throw new Error(`HTTP ${response.status}`);const raw=await response.json();data={...raw,meta:raw.meta||{},cities:arr(raw.cities),days:arr(raw.days),attractions:arr(raw.attractions),running:arr(raw.running),sources:arr(raw.sources)};if(!data.days.length)throw new Error('No itinerary days');render();refreshInlineReviews();}catch(error){$('#loading').classList.add('error');$('#loading').innerHTML='Não foi possível carregar o roteiro. <button class="button button-outline" onclick="location.reload()" type="button">Tentar novamente</button>';console.error('Itinerary load failed:',error);}}
  init();
})();
