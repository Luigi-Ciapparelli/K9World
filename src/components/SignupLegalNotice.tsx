import { LEGAL_NOTICE_VERSION, PRIVACY_CONTACT } from '../lib/legalNotices';

export function SignupPrivacyNotice({ dog = false }: { dog?: boolean }) {
  return <div className="pc-signup-notice">
    <p>{dog ? 'Nome e razza servono per preparare le richieste. Le altre informazioni sul cane sono facoltative.' : 'PortaleCinofilo usa i tuoi dati per gestire l’account. L’iscrizione non attiva comunicazioni promozionali.'}
      {' '}<a href="/privacy" target="_blank" rel="noopener noreferrer" className="pc-auth-link" aria-label="Leggi l’informativa privacy (nuova scheda)">Informativa privacy</a>.</p>
    <details><summary>Dettagli e contatto privacy</summary><p>{dog ? 'Inserisci solo ciò che serve al servizio. Evita dati sanitari delle persone o informazioni private di terzi.' : 'Luigi Ciapparelli usa nome, email e credenziali per gestire l’account; il telefono è facoltativo. L’email serve anche alla conferma e al recupero. Nell’informativa trovi finalità, fornitori, conservazione e diritti.'}
      {' '}<a href={`mailto:${PRIVACY_CONTACT}`} className="pc-auth-link pc-privacy-mail">{PRIVACY_CONTACT}</a></p></details>
  </div>;
}

export function SignupTerms({ professional, checked, onChange }: { professional: boolean; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="rounded-xl border border-stone-200 p-3 text-sm text-stone-700">
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" required checked={checked} onChange={event => onChange(event.target.checked)} aria-describedby="signup-terms-links" className="mt-1 h-4 w-4 shrink-0 accent-emerald-700" />
        <span>{professional ? 'Accetto i Termini di utilizzo e i Termini per i professionisti.' : 'Accetto i Termini di utilizzo.'}</span>
      </label>
      <p id="signup-terms-links" className="mt-2 leading-relaxed">
        <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline underline-offset-4">Termini di utilizzo (nuova scheda)</a>
        {professional && <> · <a href="/professional-terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline underline-offset-4">Termini per i professionisti (nuova scheda)</a></>}
      </p>
      <details className="mt-2"><summary>Versione dei termini</summary><p>Versione {LEGAL_NOTICE_VERSION}. L’accettazione riguarda il contratto di utilizzo e non autorizza il marketing.</p></details>
    </div>
  );
}
