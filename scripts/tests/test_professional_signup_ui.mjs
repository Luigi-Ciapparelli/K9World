// Local synthetic Auth only: never creates accounts or sends real email.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const { chromium } = await import(process.env.PC_PLAYWRIGHT_MODULE || 'playwright');
const base = (process.env.PC_TEST_BASE_URL || 'http://127.0.0.1:5196').replace(/\/$/, '');
assert.ok(['127.0.0.1', 'localhost'].includes(new URL(base).hostname), 'Local fixture server required');
const browser = await chromium.launch({ headless: true, ...(process.env.PC_CHROMIUM_PATH ? { executablePath: process.env.PC_CHROMIUM_PATH } : {}), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const errors = [];
async function setup(width = 1440) {
  const context = await browser.newContext({ viewport: { width, height: 1050 }, serviceWorkers: 'block' });
  const writes = [];
  let fail = false;
  await context.route('https://**/*', async route => {
    const url = new URL(route.request().url());
    if (!url.hostname.endsWith('.supabase.co')) return route.abort();
    assert.equal(url.hostname, 'pc-home-test.supabase.co', 'Never use production Supabase');
    if (url.pathname === '/auth/v1/signup') {
      const body = route.request().postDataJSON();
      writes.push(body);
      if (fail) { fail = false; return route.fulfill({ status: 400, json: { code: 'validation_failed', msg: 'Errore di prova: riprova' } }); }
      return route.fulfill({ status: 200, json: { id: 'd0000000-0000-0000-0000-000000000099', email: body.email, identities: [{ provider: 'email' }] } });
    }
    await route.fulfill({ status: 200, json: [] });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('dialog', dialog => { errors.push('La registrazione non deve aprire un alert: '+dialog.type()); return dialog.dismiss(); });
  return { page, context, writes, fail: () => { fail = true; } };
}
async function details(page, professional = true, withPhone = true) {
  await page.getByLabel(professional ? 'Nome e cognome del referente' : 'Nome e cognome', { exact: true }).fill('Referente di prova');
  await page.getByLabel('Email', { exact: true }).fill('pilot@example.invalid');
  const phone = page.getByLabel('Telefono', { exact: true });
  assert.equal(await phone.evaluate(el => el.required), false);
  if (withPhone) await phone.fill('+390000000000');
  await page.getByLabel('Password', { exact: true }).fill('Synthetic-only-123');
}
try {
  for (const [activity, width] of [['trainer', 1440], ['boarding', 390], ['handler', 390], ['groomer', 1440]]) {
    const t = await setup(width);
    // Same entry link used by invitations, not the generic role selection.
    await t.page.goto(base + '/become-pro');
    await t.page.getByRole('link', { name: 'Crea il tuo profilo', exact: true }).first().waitFor();
    assert.doesNotMatch(await t.page.locator('body').innerText(), /\b(beta|mvp)\b/i);
    await t.page.getByText('Iscrizione gratuita · nessuna carta', { exact: false }).waitFor();
    const listino=t.page.getByRole('region',{name:'90 giorni per provarlo sul campo'});
    await t.page.getByRole('link',{name:'Vedi prova e prezzi'}).click();
    await listino.waitFor();assert.match(t.page.url(), /#listino$/);
    assert.match(await listino.innerText(), /15 €/);
    assert.match(await listino.innerText(), /35 €/);
    assert.match(await listino.innerText(), /non sono in vendita/);
    assert.equal(await listino.getByRole('button').count(),0);
    assert.ok(await t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Professional landing overflow');
    if (process.env.PC_SCREENSHOTS) {
      await fs.mkdir(process.env.PC_SCREENSHOTS, { recursive: true });
      await t.page.screenshot({ path: `${process.env.PC_SCREENSHOTS}/professionisti-${width}.png`, fullPage: true });
    }
    await t.page.getByRole('link', { name: 'Crea il tuo profilo', exact: true }).first().click();
    await t.page.getByRole('heading', { name: 'Inizia il tuo profilo professionale' }).waitFor();
    await details(t.page, true, activity !== 'boarding');
    const select = t.page.getByLabel('Attività principale', { exact: true });
    assert.equal(await select.inputValue(), '');
    await t.page.getByRole('button', { name: 'Crea account', exact: true }).click();
    assert.equal(t.writes.length, 0, 'No silent walker signup');
    assert.ok(await select.evaluate(element => element.validity.valueMissing));
    await select.selectOption(activity);
    const terms = t.page.getByRole('checkbox', { name: 'Accetto i Termini di utilizzo e i Termini per i professionisti.', exact: true });
    assert.equal(await terms.isChecked(), false, 'No preselected acceptance');
    await t.page.getByRole('button', { name: 'Crea account', exact: true }).click();
    assert.equal(t.writes.length, 0, 'Terms must be accepted before signup');
    assert.ok(await terms.evaluate(element => element.validity.valueMissing));
    const privacy = t.page.getByRole('link', { name: 'Leggi l’informativa privacy (nuova scheda)', exact: true });
    assert.equal(await privacy.getAttribute('href'), '/privacy');
    assert.equal(await privacy.getAttribute('target'), '_blank');
    assert.equal(await t.page.getByRole('link', { name: 'Termini per i professionisti (nuova scheda)', exact: true }).getAttribute('href'), '/professional-terms');
    await terms.check();
    t.fail();
    await t.page.getByRole('button', { name: 'Crea account', exact: true }).click();
    await t.page.getByRole('alert').filter({ hasText: 'Registrazione non completata' }).waitFor();
    assert.equal(await select.inputValue(), activity, 'Retry must retain the chosen activity');
    assert.equal(await terms.isChecked(), true, 'Failed signup preserves acceptance and form data');
    assert.ok(await t.page.getByRole('button', { name: 'Crea account', exact: true }).isEnabled());
    assert.ok(await t.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Signup overflow');
    if (process.env.PC_SCREENSHOTS) {
      await fs.mkdir(process.env.PC_SCREENSHOTS, { recursive: true });
      await t.page.screenshot({ path: `${process.env.PC_SCREENSHOTS}/iscrizione-${activity}.png`, fullPage: true });
    }
    await t.page.getByRole('button', { name: 'Crea account', exact: true }).click();
    await t.page.getByRole('heading', { name: 'Controlla la tua email' }).waitFor();
    assert.equal(t.writes.length, 2);
    for (const request of t.writes) {
      assert.equal(request.data.role, 'professional');
      assert.equal(request.data.professional_type, activity);
      if (activity === 'boarding') assert.equal(Object.hasOwn(request.data,'phone'), false);
      else assert.equal(request.data.phone,'+390000000000');
      assert.equal(request.data.full_name, 'Referente di prova');
      assert.equal(request.data.dog_name, '');
      assert.deepEqual(request.data.legal_declaration, {
        terms_version: '2026-10-21.1', professional_terms_version: '2026-10-21.1',
        privacy_notice_version: '2026-10-21.1', terms_accepted: true, source: 'website-signup',
      });
    }
    await t.context.close();
  }
  const t = await setup(390);
  await t.page.goto(base + '/#/signup');
  await t.page.getByRole('button', { name: 'Professionista', exact:true }).click();
  assert.equal(await t.page.getByLabel('Attività principale', { exact: true }).inputValue(), '');
  await t.page.getByRole('checkbox').check();
  await t.page.getByRole('button', { name: 'Proprietario', exact:true }).click();
  assert.equal(await t.page.getByLabel('Attività principale', { exact: true }).count(), 0);
  await details(t.page, false, false);
  await t.page.getByRole('button', { name: 'Continua: il tuo cane', exact: true }).click();
  await t.page.getByRole('heading', { name: 'Presentaci il tuo cane' }).waitFor();
  assert.equal(t.writes.length, 0, 'Owner must complete dog onboarding before account creation');
  assert.equal(await t.page.getByRole('link', { name: 'Termini per i professionisti (nuova scheda)', exact: true }).count(), 0);
  const ownerTerms = t.page.getByRole('checkbox', { name: 'Accetto i Termini di utilizzo.', exact: true });
  assert.equal(await ownerTerms.isChecked(), false, 'Changing role resets acceptance');
  await t.page.getByLabel('Nome del cane', { exact: true }).fill('Cane di prova');
  await t.page.getByPlaceholder('Razza, es. Rottweiler').fill('Meticcio');
  await t.page.getByRole('option', { name: /Meticcio \/ altra razza/ }).click();
  await t.page.getByRole('button', { name: 'Crea account', exact: true }).click();
  assert.equal(t.writes.length, 0, 'Owner acceptance is required too');
  await ownerTerms.check();
  await t.page.getByRole('button', { name: 'Crea account', exact: true }).click();
  await t.page.getByRole('heading', { name: 'Controlla la tua email' }).waitFor();
  assert.equal(t.writes.length, 1);
  assert.equal(t.writes[0].data.role, 'owner');
  assert.equal(Object.hasOwn(t.writes[0].data,'phone'), false);
  assert.equal(t.writes[0].data.legal_declaration.professional_terms_version, null);
  assert.equal(t.writes[0].data.legal_declaration.terms_accepted, true);
  await t.context.close();
  assert.deepEqual(errors, []);
  console.log('OK: registrazione proprietario e quattro attività, termini non preselezionati, informativa accessibile, versioni inviate, cambio ruolo e retry. Auth simulata; la dichiarazione non è una ricevuta server immutabile.');
} finally { await browser.close(); }
