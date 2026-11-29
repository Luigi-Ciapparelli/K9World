// Exercise the public contract of the authenticated editor. All network I/O is intercepted locally.
import assert from 'node:assert/strict';import {chromium} from 'playwright';
const base=process.env.PC_TEST_BASE_URL||'http://127.0.0.1:5251';assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname));
const uid='a0000000-0000-4000-a000-000000000001',user={id:uid,email:'staff@example.invalid',aud:'authenticated',role:'authenticated',email_confirmed_at:'2026-10-01T00:00:00Z'};
const browser=await chromium.launch({headless:true,...(process.env.PC_CHROMIUM_PATH?{executablePath:process.env.PC_CHROMIUM_PATH}:{}),args:['--no-sandbox']});
try{const ctx=await browser.newContext({viewport:{width:375,height:812},locale:'it-IT',serviceWorkers:'block'});await ctx.addInitScript(u=>localStorage.setItem('sb-pc-home-test-auth-token',JSON.stringify({access_token:'fixture',refresh_token:'fixture',expires_at:2208988800,token_type:'bearer',user:u})),user);
const requests=[],outside=[],errors=[];let fail=true;
await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin===base)return r.continue();if(u.hostname!=='pc-home-test.supabase.co'){outside.push(u.origin);return r.abort();}const op=u.pathname.split('/').at(-1);
if(op==='save_my_calendar_service'){requests.push(r.request().postDataJSON());return r.fulfill(fail?{status:400,json:{message:'fixture'}}:{json:requests.at(-1).p_service_id});}
return r.fulfill({json:op==='user'?user:op==='profiles'?{...user,full_name:'Elena Demo',email_verified:true,role:'professional'}:op==='professionals'?{id:uid,professional_type:'trainer',listing_type:'individual',bio:'',zone_text:'Rimini',approved:false,approval_status:'pending'}:op==='booking_rules'?null:[]});});
const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);await p.goto(base+'/#/pro/settings?step=services');
await p.getByRole('button',{name:'Aggiungi servizio'}).click();const form=p.locator('.pc-service-editor');
const save=form.getByRole('button',{name:'Salva servizio'});await save.click();assert.equal(requests.length,0);
await form.getByLabel('Nome del servizio').fill('Pensione giornaliera');await form.getByLabel('Categoria').selectOption('boarding');await form.getByLabel('Tipo di durata').selectOption('daily');await form.getByLabel('Prezzo per prenotazione').fill('35,50');await form.getByRole('radio',{name:'Viola'}).check();
await save.click();await form.getByRole('alert').filter({hasText:'Salvataggio non confermato'}).waitFor();assert.equal(await form.getByLabel('Giorni',{exact:true}).inputValue(),'1');fail=false;await save.click();await p.getByRole('status').filter({hasText:'Servizio salvato'}).waitFor();
assert.equal(requests.length,2);assert.deepEqual(requests[0],requests[1]);const q=requests[1];assert.deepEqual([q.p_name,q.p_price,q.p_duration_minutes,q.p_calendar_color,q.p_service_type,q.p_active],['Pensione giornaliera',35.5,1440,'#7C3AED','boarding',true]);await p.getByRole('button',{name:'Modifica Pensione giornaliera'}).click();assert.equal(await form.getByLabel('Tipo di durata').inputValue(),'daily');assert.equal(await form.getByLabel('Prezzo per prenotazione').inputValue(),'35.5');const editButton = p.getByRole('button', {name:'Modifica Pensione giornaliera'});
await form.getByRole('button', {name:'Chiudi', exact:true}).press('Enter');
await editButton.waitFor();
await p.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Modifica Pensione giornaliera', undefined, {timeout:3000});
assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await ctx.close();console.log('OK: servizio di pensione, 1 giorno, 35,50 €, colore, validazione, errore recuperabile e ripetizione con lo stesso ID. Nessun invio online.');
}finally{await browser.close();}
