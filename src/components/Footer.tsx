import { Mail, ShieldCheck } from 'lucide-react';
import { RouteLink } from './RouteLink';

const CONTACT_EMAIL = 'info@portalecinofilo.com';

export function AccountLegalLinks() {
  return (
    <footer aria-label="Informazioni legali dell’area personale" className="border-t border-stone-200 bg-stone-50 px-4 py-5 text-sm text-stone-700">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-5 gap-y-3">
        <a href="/privacy#richieste-privacy" className="underline underline-offset-4">Privacy e diritti sui dati</a>
        <RouteLink to="/cookies" className="underline underline-offset-4">Cookie e dati locali</RouteLink>
        <RouteLink to="/terms" className="underline underline-offset-4">Termini di utilizzo</RouteLink>
        <RouteLink to="/professional-terms" className="underline underline-offset-4">Termini per i professionisti</RouteLink>
      </div>
    </footer>
  );
}

export function Footer() {

  return (
    <footer className="bg-[#18211C] text-[#D7DED8] border-t border-[#2E3932]">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid md:grid-cols-[1.35fr_0.8fr_1.15fr] gap-8">
          <div>
            <RouteLink to="/"
              className="flex items-center gap-3 text-white"
            >
              <img
                src="/brand/portalecinofilo-mark.png"
                alt=""
                aria-hidden="true"
                className="w-9 h-9 object-contain brightness-0 invert"
              />
              <span className="text-xl font-semibold tracking-tight">PortaleCinofilo</span>
            </RouteLink>

            <p className="text-sm text-[#AAB4AD] mt-4 max-w-md">
              Conoscenza cinofila, professionisti verificabili e continuità tra persona, cane e professionista.
            </p>

            <div className="inline-flex items-center gap-2 mt-5 rounded-full border border-[#235B40] bg-[#163D2A]/70 px-4 py-2 text-sm text-[#E4EEE7]">
              <ShieldCheck className="w-4 h-4" />
              Cultura cinofila accessibile
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold mb-3">Piattaforma</h3>
            <div className="space-y-2 text-sm">
              <RouteLink to="/search?type=trainer" className="block hover:text-white">Trova aiuto per il cane</RouteLink>
              <RouteLink to="/impara" className="block hover:text-white">Impara</RouteLink>
              <RouteLink to="/impara/esercizi" className="block hover:text-white">Esercizi</RouteLink>
              <RouteLink to="/razze" className="block hover:text-white">Esplora le razze</RouteLink>
              <RouteLink to="/prima-del-cane" className="block hover:text-white">Test di scelta del cane</RouteLink>
              <RouteLink to="/scegliere-allevatore" className="block hover:text-white">Guida agli allevatori</RouteLink>
              <RouteLink to="/sport" className="block hover:text-white">Sport cinofili</RouteLink>
              <RouteLink to="/esposizioni" className="block hover:text-white">Esposizioni</RouteLink>
              <RouteLink to="/become-pro" className="block hover:text-white">Gestionale per professionisti</RouteLink>
              <RouteLink to="/ranking" className="block hover:text-white">Come funziona il ranking</RouteLink>
            </div>
          </div>

          <div>
            <h3 className="text-white font-bold mb-3">Informazioni e regole</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-y-2 gap-x-4 text-sm">
              <RouteLink to="/chi-siamo" className="text-left hover:text-white">Chi siamo</RouteLink>
              <RouteLink to="/privacy" className="text-left hover:text-white">Informativa privacy</RouteLink>
              <RouteLink to="/cookies" className="text-left hover:text-white">Cookie e dati locali</RouteLink>
              <RouteLink to="/terms" className="text-left hover:text-white">Termini di utilizzo</RouteLink>
              <RouteLink to="/professional-terms" className="text-left hover:text-white">Termini per i professionisti</RouteLink>
              <RouteLink to="/contact" className="text-left hover:text-white">Contatti</RouteLink>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Segnalazione%20PortaleCinofilo`}
                className="hover:text-white"
              >
                Segnala un problema
              </a>
            </div>

            <div className="flex items-center gap-2 text-sm text-[#AAB4AD] mt-5">
              <Mail className="w-4 h-4 shrink-0" />
              <a className="hover:text-white break-all" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </div>
            {/* portal-public-phone-3534077841 */}
            <a
              href="tel:+393534077841"
              className="mt-3 inline-flex items-center gap-2 rounded text-sm text-[#AAB4AD] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5A33A]"
            >
              Telefono: +39 353 407 7841
            </a>
          </div>
        </div>

        <div className="border-t border-[#2E3932] mt-8 pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs text-[#859189]">
          <p>© 2026 PortaleCinofilo · Luigi Ciapparelli. Tutti i diritti riservati.</p>
          <p>Formazione di base gratuita · pagamenti delle prestazioni concordati direttamente.</p>
        </div>
      </div>
    </footer>
  );
}
