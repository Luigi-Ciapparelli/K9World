// Exercise the actual search and learning UI, using only synthetic data.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright';
const external=process.env.PC_TEST_BASE_URL;
const server=external?null:await preview({preview:{port:5217,host:'127.0.0.1',strictPort:true}});
const base=external||'http://127.0.0.1:5217';
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname), 'Run against a local preview only');
const shots=process.env.PC_SCREENSHOTS, baseline=process.env.PC_CAPTURE_BASELINE==='1';
let browser;
const record=(id,name,years)=>({id:'d0000000-0000-0000-0000-'+String(id).padStart(12,'0'),display_name:name,zone_text:'Comune dimostrativo',entity_kind:'professional',experience_start_year:new Date().getFullYear()-years,matching_services:[],distance_km:4});
const two=[record(1,'Educatore demo A',4),record(2,'Educatrice demo B',9)];
try{
 browser=await chromium.launch({headless:true,...(process.env.PC_CHROMIUM_PATH?{executablePath:process.env.PC_CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 if(shots) await mkdir(shots,{recursive:true});
 for(const [width,height] of [[375,667],[1440,900]]) for(const theme of ['light','dark']){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width===375,locale:'it-IT',colorScheme:theme,serviceWorkers:'block'});
  const p=await ctx.newPage();p.setDefaultTimeout(9000);
  let response='empty',release;const responseGate=new Promise(resolve=>{release=resolve;});let query;const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://**/*',async r=>{
    const u=new URL(r.request().url());if(u.hostname!==new URL(base).hostname&&u.hostname!=='pc-home-test.supabase.co')return r.abort();
    if(u.hostname===new URL(base).hostname)return r.continue();
    const name=u.pathname.split('/').pop();if(name==='list_sport_disciplines') return r.fulfill({json:[{id:'obedience',label:'Obedience',description:'',aliases:[]}]});
    if (name.startsWith('search_')) {
      query = { name, body: r.request().postDataJSON() };
      if (response === 'hold') await responseGate;
      if (response === 'failure') return r.fulfill({ status: 400, json: { message: 'demo only' } });
      if (response === 'null') return r.fulfill({ contentType: 'application/json', body: 'null' });
      const rows = response === 'two' ? two : response === 'one' ? [two[0]] : [];
      return r.fulfill({ json: rows });
    }
    return r.fulfill({json:[]});
  });
  const snap=async name=>{if(shots)await p.screenshot({path:join(shots,name+'-'+width+'-'+theme+'.png'),animations:'disabled'});};
  const empty=()=>p.getByRole('region',{name:'Nessun risultato',exact:true});
  const contact = p.getByRole('link', { name: 'Scrivi alla redazione', exact: true });
  const jump = p.getByRole('link', { name: 'Vai all’esito della ricerca', exact: true });
  if(baseline){
    await p.goto(base+'/search');await p.getByText(/Nessun risultato corrisponde|Nessun risultato per questa ricerca/).first().waitFor();await snap('discovery');
    await p.goto(base+'/prima-del-cane');await p.getByRole('heading',{name:'Qual è il tuo rapporto attuale con i cani?'}).waitFor();await snap('before-dog');
    await ctx.close();continue;
  }
  await p.goto(base+'/search?type=trainer');await empty().waitFor();
  assert.equal(await contact.count(), 0, 'No editorial contact when opening the directory');
  await p.getByRole('button', { name: 'Cerca', exact: true }).click();
  await contact.waitFor();
  if (width === 375) {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    for (const entry of ['form', 'direct']) {
      if (entry === 'direct') await p.goto(base + '/search?type=trainer&address=Pennabilli%20(RN)');
      await jump.waitFor();
      const jumpBounds = await jump.boundingBox();
      assert.ok(jumpBounds.y >= 0 && jumpBounds.y + jumpBounds.height <= height);
      assert.ok(jumpBounds.height >= 44, 'The link can be tapped without zooming');
      if (entry === 'direct') await jump.tap();
      else { await jump.focus(); await jump.press('Enter'); }
      const heading = p.getByRole('heading', { name: 'Risultati della ricerca', exact: true });
      assert.ok(await heading.evaluate(el => document.activeElement === el), 'Move keyboard focus to the results');
      const headerBox = await p.locator('.pc-site-header').boundingBox();
      const titleBox = await heading.boundingBox();
      assert.ok(titleBox.y >= headerBox.y + headerBox.height && titleBox.y + titleBox.height <= height,
        'Keep the results title visible below the sticky navigation');
      const contactBounds = await contact.boundingBox();
      assert.ok(contactBounds.y >= 0 && contactBounds.y + contactBounds.height <= height);
      await p.keyboard.press('Tab');
      assert.ok(await contact.evaluate(el => document.activeElement === el), 'Continue into the result actions');
    }
  } else {
    assert.equal(await jump.isVisible(), false, 'No extra shortcut on desktop');
  }
  assert.match(new URL(await contact.getAttribute('href')).searchParams.get('body'), /educazione|addestramento/i);
  assert.equal(await p.getByLabel('Ordina per').count(),0);assert.equal(await p.getByRole('button',{name:'Azzera filtri',exact:true}).count(),0);
  if (width === 375 && theme === 'light') {
    for (const [parameters, service, town] of [
      ['type=trainer&address=', /educazione|addestramento/i, ''],
      ['type=trainer&address=Santarcangelo%20di%20Romagna', /educazione|addestramento/i, 'Santarcangelo di Romagna'],
      ['type=boarding&address=Rimini%20(RN)', /pensione/i, 'Rimini'],
      ['type=trainer&address=Via%20del%20Cane%2012', /educazione|addestramento/i, ''],
      ['type=boarding&lat=44.12345&lng=12.54321&session=synthetic-marker', /pensione/i, ''],
    ]) {
      await p.goto(base + '/search?' + parameters);
      await contact.waitFor();
      await empty().getByRole('button', { name: 'Cambia zona' }).waitFor();
      await empty().getByRole('link', { name: 'Esplora Impara' }).waitFor();
      if (town) await empty().getByRole('heading').filter({ hasText: town }).waitFor();
      const draft = new URL(await contact.getAttribute('href'));
      assert.equal(draft.protocol, 'mailto:');
      assert.equal(draft.pathname, 'info@portalecinofilo.com');
      assert.ok([...draft.searchParams.keys()].every(key => ['subject', 'body'].includes(key)));
      const message = [...draft.searchParams.values()].join(' ');
      assert.match(message, service);
      if (town) assert.ok(message.toLocaleLowerCase('it').includes(town.toLocaleLowerCase('it')), 'Include the searched municipality');
      else assert.doesNotMatch(message, /Santarcangelo|Rimini/);
      assert.doesNotMatch(message, /44\.12345|12\.54321|Via del Cane|synthetic-marker|localhost|127\.0\.0\.1|undefined|null/i);
      const bounds = await contact.boundingBox();
      assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width);
    }
    // Exercise the link without launching the system's mail application.
    const writes = [];
    const observe = request => { if (request.method() !== 'GET') writes.push(request.url()); };
    p.on('request', observe);
    await contact.evaluate(link => link.addEventListener('click', event => event.preventDefault(), { once: true }));
    await contact.click();
    await p.waitForLoadState('networkidle');
    p.off('request', observe);
    assert.deepEqual(writes, [], 'Opening a draft must not submit a request');
    for (const path of ['/sport', '/esposizioni', '/search?training=hunting', '/search?max_price=35']) {
      await p.goto(base + path);
      await empty().waitFor();
      assert.equal(await contact.count(), 0, 'No editorial draft for ' + path);
    }
    response = 'null';
    await p.goto(base + '/search?type=boarding');
    await p.getByRole('alert').filter({ hasText: /Impossibile caricare/ }).waitFor();
    assert.equal(await contact.count(), 0, 'A null payload does not prove the area is uncovered');
    response = 'empty';
    await p.goto(base + '/search?type=trainer&address=');
    await empty().waitFor();
  }
  const city=p.getByRole('combobox',{name:/Città o zona/});
  const inputBounds=await city.boundingBox(),gpsBounds=await p.getByRole('button',{name:'Usa la mia posizione'}).boundingBox();
  assert.ok(inputBounds.y+inputBounds.height<=gpsBounds.y,'GPS must not overlap city field');
  assert.ok(inputBounds.width>=200,'long town names get usable horizontal space');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await snap('discovery');await p.getByRole('button',{name:'Cambia zona'}).click();assert.ok(await city.evaluate(n=>n===document.activeElement));
  response='hold';
  const received = p.waitForRequest(r=>r.url().endsWith('/search_public_professionals') && r.postDataJSON()?.p_zone_text==='Comune dimostrativo');
  await city.fill('Comune dimostrativo');await city.press('Enter');await p.getByText('Caricamento dei risultati…',{exact:true}).waitFor();
  assert.equal(await jump.isVisible(), false, 'Skip link stays unavailable until the response arrives');
  assert.equal(await empty().count(),0);
  assert.equal(await contact.count(), 0, 'Still loading');
  await received;response='two';release();await p.getByRole('heading',{name:'Educatore demo A'}).waitFor();await p.getByLabel('Ordina per').selectOption('experience');assert.match(await p.getByRole('article').first().innerText(),/Educatrice demo B/);
  assert.equal(await contact.count(), 0, 'Professionals found');
  if(width===375)await p.getByRole('button',{name:/Filtri facoltativi/}).click();
  await p.getByRole('button',{name:'Struttura / centro',exact:true}).click();await empty().getByText('Nessun risultato con questi filtri').waitFor();
  assert.equal(await contact.count(), 0, 'A filter hid available professionals');
  await empty().getByRole('button',{name:'Azzera filtri'}).click();await p.getByRole('heading',{name:'Educatore demo A'}).waitFor();
  response='failure';await city.fill('Zona temporanea');await city.press('Enter');await p.getByRole('alert').filter({hasText:'Impossibile caricare'}).waitFor();assert.equal(await empty().count(),0);
  assert.equal(await contact.count(), 0, 'Search failed');
  const retry = p.getByRole('button', { name: 'Riprova', exact: true });
  if (width === 375) {
    const target = await retry.boundingBox();
    assert.ok(target && target.width >= 44 && target.height >= 44, 'Riprova has a full-size touch target');
  }
  const resultsHeading = p.locator('#esito-ricerca');
  await retry.focus();
  await retry.press('Enter');
  await p.getByText('Caricamento dei risultati…', { exact: true }).waitFor();
  await retry.waitFor();
  assert.ok(await resultsHeading.evaluate(node => node === document.activeElement));
  await p.keyboard.press('Tab');
  assert.ok(await retry.evaluate(node => node === document.activeElement));
  response = 'one';
  await retry.press('Enter');
  await p.getByRole('heading', { name: 'Educatore demo A' }).waitFor();
  await p.getByRole('status').filter({ hasText: /^1 risultato vicino a Zona temporanea\.$/ }).waitFor();
  assert.ok(await resultsHeading.evaluate(node => node === document.activeElement));
  assert.equal(await p.getByLabel('Ordina per').count(), 0);
  response = 'empty';
  await p.goto(base + '/search?type=trainer&address=Rimini');
  await empty().getByRole('heading', {name:/Rimini/}).waitFor();
  const suggestions = p.getByLabel('Comuni suggeriti');
  assert.equal(await suggestions.isVisible(), false, 'A town from the URL does not open suggestions');
  await empty().getByRole('button', {name:'Cambia zona'}).click();
  assert.equal(await suggestions.isVisible(), false, 'Focusing the existing town does not open suggestions');
  await city.fill('Santarcang');
  const choice = suggestions.getByRole('option', {name:/Santarcangelo di Romagna/});
  await choice.waitFor();
  await city.press('Tab');
  assert.ok(await choice.evaluate(el => el === document.activeElement));
  await choice.press('Escape');
  assert.equal(await suggestions.isVisible(), false);
  assert.equal(await city.inputValue(), 'Santarcang');
  assert.ok(await city.evaluate(el => el === document.activeElement));
  await city.press('End');
  await city.press('e');
  await choice.waitFor();
  await city.press('Tab');
  await choice.press('Enter');
  assert.match(await city.inputValue(), /^Santarcangelo di Romagna \(RN\)$/);
  assert.equal(await suggestions.isVisible(), false);
  assert.ok(await city.evaluate(el => el === document.activeElement));
  const submit = p.getByRole('button', {name:'Cerca',exact:true});
  await submit.click();
  await p.waitForURL(url => url.searchParams.get('address') === 'Santarcangelo di Romagna (RN)' && url.searchParams.has('lat'));
  await city.fill('Pennabilli');
  await suggestions.getByRole('option', {name:/Pennabilli/}).waitFor();
  if (width === 375) await submit.tap(); else await submit.click();
  await p.waitForURL(url => url.searchParams.get('address') === 'Pennabilli');
  assert.equal(await suggestions.isVisible(), false, 'First click or tap submits even when the inline list is open');
  await p.goBack();
  await empty().getByRole('heading', {name:/Santarcangelo di Romagna/}).waitFor();
  assert.equal(await suggestions.isVisible(), false, 'Returning to a previous search keeps the list closed');
  await city.fill('San');
  await city.press('Escape');
  await city.press('ArrowUp');
  const selected = suggestions.getByRole('option', {selected:true});
  assert.equal(await city.getAttribute('aria-activedescendant'), await selected.getAttribute('id'));
  assert.equal(await selected.getAttribute('id'), await suggestions.getByRole('option').last().getAttribute('id'));
  assert.ok(await selected.evaluate(el => {
    const list = el.parentElement.getBoundingClientRect(), row = el.getBoundingClientRect(), style = getComputedStyle(el);
    return row.top >= list.top && row.bottom <= list.bottom && parseFloat(style.outlineWidth) >= 2 && parseFloat(style.outlineOffset) < 0;
  }), 'The last option and its inset outline must be visible inside the scrollable list');
  await city.press('ArrowDown');
  assert.equal(await selected.getAttribute('id'), await suggestions.getByRole('option').first().getAttribute('id'));
  await city.press('Tab');
  assert.ok(await selected.evaluate(el => el === document.activeElement));
  await p.keyboard.press('ArrowDown');
  assert.equal(await selected.getAttribute('id'), await suggestions.getByRole('option').nth(1).getAttribute('id'));
  assert.ok(await selected.evaluate(el => el === document.activeElement));
  await p.keyboard.press('Escape');
  for (const term of ['Castro','Cesenat']) {
    await city.fill(term);
    const request = p.waitForRequest(r => r.url().endsWith('/search_public_professionals') && r.method() === 'POST');
    await city.press('Enter');
    const body = (await request).postDataJSON();
    assert.equal(body.p_zone_text, term);
    assert.equal(body.p_lat, null);
    assert.equal(body.p_lng, null);
    assert.equal(new URL(p.url()).searchParams.has('lat'), false);
  }
  for (const [province, lat, lng] of [['BG',45.8038035,10.0669787],['LE',40.0081838,18.4255237]]) {
    await city.fill('Castro');
    const target = suggestions.getByRole('option', {name:new RegExp('^Castro \\(' + province + '\\)')});
    if (province === 'BG') await target.click();
    else {
      await city.press('ArrowDown');
      await city.press('ArrowDown');
      assert.equal(await city.getAttribute('aria-activedescendant'), await target.getAttribute('id'));
      await city.press('Enter');
    }
    assert.equal(await city.inputValue(), 'Castro (' + province + ')');
    const request = p.waitForRequest(r => r.url().endsWith('/search_public_professionals') && r.method() === 'POST');
    await submit.click();
    const body = (await request).postDataJSON();
    assert.equal(body.p_lat, lat);
    assert.equal(body.p_lng, lng);
    assert.equal(body.p_zone_text, null);
  }
  await p.goto(base+'/sport');await p.getByLabel('Disciplina sportiva').selectOption('obedience');await Promise.all([p.waitForResponse(r=>r.url().endsWith('/search_sport_professionals')&&r.request().postDataJSON()?.p_discipline_id==='obedience'),p.getByRole('button',{name:'Trova addestratore per disciplina'}).click()]);assert.equal(query.body.p_discipline_id,'obedience');
  await p.goto(base+'/esposizioni');await p.getByRole('button',{name:'Handler per esposizioni'}).click();await Promise.all([p.waitForResponse(r=>r.url().endsWith('/search_exhibition_professionals')&&r.request().postDataJSON()?.p_service_type==='handler'),p.getByRole('button',{name:'Cerca',exact:true}).click()]);
  await p.goto(base+'/impara');await p.getByRole('button',{name:'Inizia dalle basi'}).click();const first=p.locator('.im-reading h2').first(),outline=p.locator('.im-outline');
  await first.waitFor();assert.ok(await first.evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('.im-outline'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  if(width===375)assert.ok((await first.boundingBox()).y<(await outline.boundingBox()).y);
  const lesson=p.url();await p.goto(base+'/impara');await p.getByRole('button',{name:'Riprendi il percorso'}).click();assert.equal(p.url(),lesson);
  await p.goto(base+'/prima-del-cane');await p.getByText('Domanda 1 di 8',{exact:true}).waitFor();await p.getByText('0 di 8 risposte date',{exact:true}).waitFor();
  const answer=p.getByRole('button',{name:/Sarebbe il mio primo cane/});const ab=await answer.boundingBox();assert.ok(ab.y>=0&&ab.y+ab.height<=height,'first full answer should be inside initial viewport');
  await snap('before-dog');await answer.focus();await answer.press('Space');await p.getByText('1 di 8 risposte date',{exact:true}).waitFor();
  await p.getByRole('button',{name:'Continua',exact:true}).click();await p.getByText('Domanda 2 di 8').waitFor();assert.equal(await p.getByRole('progressbar',{name:'Risposte date'}).getAttribute('value'),'1');
  await p.getByRole('button',{name:'Indietro'}).click();await p.getByText('Domanda 1 di 8').waitFor();assert.equal(await p.getByRole('progressbar',{name:'Risposte date'}).getAttribute('value'),'1');
  await p.reload();await p.getByText('Domanda 2 di 8').waitFor();assert.deepEqual(errors,[]);
  await ctx.close();
 }
 console.log(baseline?'OK: schermate di riferimento delle due pagine.':'OK: ricerca quotidiana/sport/esposizioni, GPS separato, caricamento/errore/riprova e zero con/senza filtri, ordinamento 1/2 risultati, quiz e progressi, ripresa, lettura, 375/1440 chiaro/scuro e tastiera.');
}finally{await browser?.close();if(server)await new Promise(resolve=>server.httpServer.close(resolve));}
