import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { RouterProvider, useRouter } from './lib/RouterContext';
import { Navbar } from './components/Navbar';
import { OwnerAreaNav } from './components/OwnerAreaNav';
import { AccountProfileRecovery } from './components/AccountProfileRecovery';
import { Chatbot } from './components/Chatbot';
import { AccountLegalLinks, Footer } from './components/Footer';
import { continuityEnabled } from './lib/continuity';
import { ThemeProvider } from './lib/ThemeContext';
import { PageMetadata } from './components/PageMetadata';
import { NotFoundPage } from './pages/NotFoundPage';
import { HomePage } from './pages/HomePage';
import { confirmationPage } from './lib/signupConfirmation';
import { usePasswordRecovery } from './lib/passwordRecovery';
import { ConnectionNotice, PageErrorBoundary, PageLoading } from './components/PageRecovery';

const CentreAgendaPage = lazy(() => import('./pages/CentreAgendaPage').then(m => ({ default: m.CentreAgendaPage })));
const CentreCollaborationsPage = lazy(() => import('./pages/CentreCollaborationsPage').then(module => ({default:module.CentreCollaborationsPage})));
const AccountContactsPage = lazy(() => import('./pages/AccountContactsPage').then(module => ({ default: module.AccountContactsPage })));

const ConfirmEmailPage = lazy(() => import('./pages/ConfirmEmailPage').then(module => ({ default: module.ConfirmEmailPage })));
const ForgotPasswordPage = lazy(() => import('./pages/PasswordRecoveryPages').then(module => ({ default: module.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/PasswordRecoveryPages').then(module => ({ default: module.ResetPasswordPage })));

const SignInPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({ default: module.SignInPage }))
);
const SignUpPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({ default: module.SignUpPage }))
);
const SearchPage = lazy(() =>
  import('./pages/SearchPage').then((module) => ({ default: module.SearchPage }))
);
const ProfessionalProfile = lazy(() =>
  import('./pages/ProfessionalProfile').then((module) => ({
    default: module.ProfessionalProfile,
  }))
);
const FciGroupPage = lazy(() =>
  import('./pages/FciGroupPage').then((module) => ({ default: module.FciGroupPage }))
);
const BreedIndexPage = lazy(() => import('./pages/BreedIndexPage').then(m => ({default:m.BreedIndexPage})));
const AboutPage = lazy(() => import('./pages/LegalPages').then(m=>({default:m.AboutPage})));
const BreedPage = lazy(() =>
  import('./pages/BreedPage').then((module) => ({ default: module.BreedPage }))
);
const BreederGuidePage = lazy(() =>
  import('./pages/BreederGuidePage').then((module) => ({
    default: module.BreederGuidePage,
  }))
);
const ImparaHomePage = lazy(() =>
  import('./pages/ImparaHomePage').then((module) => ({
    default: module.ImparaHomePage,
  }))
);
const FieldPracticePage = lazy(() => import('./pages/FieldPracticePage').then(m => ({default:m.FieldPracticePage})));
const ImparaLessonPage = lazy(() =>
  import('./pages/ImparaLessonPage').then((module) => ({
    default: module.ImparaLessonPage,
  }))
);
const BeforeDogPage = lazy(() =>
  import('./pages/BeforeDogPage').then((module) => ({ default: module.BeforeDogPage }))
);
const OwnerDashboard = lazy(() =>
  import('./pages/owner/OwnerDashboard').then((module) => ({
    default: module.OwnerDashboard,
  }))
);
const OwnerBookings = lazy(() =>
  import('./pages/owner/OwnerBookings').then((module) => ({
    default: module.OwnerBookings,
  }))
);
const SubscriptionsPage = lazy(() => import('./pages/SubscriptionsPage').then(module => ({ default: module.SubscriptionsPage })));
const PassesPage = lazy(() => import('./pages/PassesPage').then(module => ({ default: module.PassesPage })));
const DogsPage = lazy(() =>
  import('./pages/owner/DogsPage').then((module) => ({ default: module.DogsPage }))
);
const DogDetailPage = lazy(() =>
  import('./pages/owner/DogDetailPage').then((module) => ({
    default: module.DogDetailPage,
  }))
);
const ProDashboard = lazy(() =>
  import('./pages/pro/ProDashboard').then((module) => ({
    default: module.ProDashboard,
  }))
);
const ProBookings = lazy(() =>
  import('./pages/pro/ProBookings').then((module) => ({
    default: module.ProBookings,
  }))
);
const ProTeam = lazy(() => import('./pages/pro/ProTeam').then(module => ({ default: module.ProTeam })));
const ProCalendar = lazy(() =>
  import('./pages/pro/ProCalendar').then((module) => ({ default: module.ProCalendar }))
);
const ProCRM = lazy(() =>
  import('./pages/pro/ProCRM').then((module) => ({ default: module.ProCRM }))
);
const ProAnalytics = lazy(() =>
  import('./pages/pro/ProAnalytics').then((module) => ({
    default: module.ProAnalytics,
  }))
);
const ProSettings = lazy(() =>
  import('./pages/pro/ProSettings').then((module) => ({
    default: module.ProSettings,
  }))
);
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((module) => ({
    default: module.AdminDashboard,
  }))
);
const BecomeProPage = lazy(() =>
  import('./pages/BecomeProPage').then((module) => ({
    default: module.BecomeProPage,
  }))
);
const PrivacyPage = lazy(() =>
  import('./pages/LegalPages').then((module) => ({ default: module.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages').then((module) => ({ default: module.TermsPage }))
);
const CookiePage = lazy(() =>
  import('./pages/LegalPages').then((module) => ({ default: module.CookiePage }))
)
const ProfessionalTermsPage = lazy(() =>
  import('./pages/LegalPages').then((module) => ({ default: module.ProfessionalTermsPage }))
)
const RankingPage = lazy(() =>
  import('./pages/LegalPages').then((module) => ({ default: module.RankingPage }))
)

const ContactPage = lazy(() =>
  import('./pages/LegalPages').then((module) => ({ default: module.ContactPage }))
);
const ContinuityPage = lazy(() => import('./pages/continuity/ContinuityPage').then(module => ({ default: module.ContinuityPage })));
function SignInRedirect({ contacts }: { contacts: boolean }) {
  const { navigate } = useRouter();
  useEffect(() => { navigate('/signin', contacts ? { fromContacts: '1' } : {}); }, [contacts, navigate]);
  return null;
}
function AppShell() {
  const { path, navigate } = useRouter();
  const { user, profile, loading } = useAuth();
  const recovery = usePasswordRecovery();

  const basePath = path.split('?')[0];
  useEffect(() => {
    // Leave the original callback URL untouched until Supabase has consumed it.
    if ((recovery.status === 'ready' || recovery.status === 'invalid') && basePath !== '/reset-password') navigate('/reset-password');
  }, [recovery.status, basePath, navigate]);
  const queryParams = path.includes('?')
    ? new URLSearchParams(path.split('?')[1])
    : new URLSearchParams();

  const signupRole = queryParams.get('role') === 'professional' ? 'professional'
    : queryParams.get('role') === 'owner' ? 'owner' : undefined;

  const isAdminRoute = basePath === '/admin' || basePath.startsWith('/admin/');
  const isProRoute = basePath === '/pro' || basePath.startsWith('/pro/');
  const isOwnerRoute = basePath === '/owner' || basePath.startsWith('/owner/');
  const isAccountRoute = ['/account/contacts','/account/centres','/account/centre-agenda'].includes(basePath);
  const isProtectedRoute = isAdminRoute || isProRoute || isOwnerRoute || isAccountRoute;

  const roleHome =
    profile?.role === 'admin'
      ? '/admin'
      : profile?.role === 'professional'
        ? '/pro'
        : '/owner';

  if (basePath === '/forgot-password' || basePath === '/reset-password' || recovery.status !== 'idle') {
    return <PageErrorBoundary key={basePath}><Suspense fallback={<PageLoading />}>
      {basePath === '/forgot-password' && recovery.status === 'idle' ? <ForgotPasswordPage /> : <ResetPasswordPage />}
    </Suspense></PageErrorBoundary>;
  }

  if (basePath === confirmationPage) {
    return <PageErrorBoundary key={basePath}><Suspense fallback={<PageLoading />}><ConfirmEmailPage /></Suspense></PageErrorBoundary>;
  }

  if (loading && basePath !== '/' && basePath !== '') {
    return <PageLoading />;
  }

  if (isProtectedRoute) {
    if (!user) return <SignInRedirect contacts={basePath === '/account/contacts'} />;

    if (!profile) return <AccountProfileRecovery key={user.id} />;

    const canAccessAdmin = isAdminRoute && profile.role === 'admin';
    const canAccessPro =
      isProRoute && (profile.role === 'professional' || profile.role === 'admin');
    const canAccessOwner =
      isOwnerRoute && (profile.role === 'owner' || profile.role === 'admin');

    if (!canAccessAdmin && !canAccessPro && !canAccessOwner && !isAccountRoute) {
      navigate(roleHome);
      return null;
    }
  }

  let content: ReactNode;

  if (basePath === '/' || basePath === '') content = <HomePage />;
  else if (basePath === '/signin') content = <SignInPage />;
  else if (basePath === '/signup') content = <SignUpPage defaultRole={signupRole} />;
  else if (basePath === '/become-pro') content = <BecomeProPage />;
  else if (basePath === '/search') content = <SearchPage key="companion" />;
  else if (basePath === '/esposizioni') content = <SearchPage key="exhibitions" exhibitions />;
  else if (basePath === '/sport') content = <SearchPage key="sport" sport />;
  else if (basePath === '/services') content = <HomePage />;
  else if (basePath.startsWith('/p/')) {
    const id = basePath.slice(3);
    content = <ProfessionalProfile id={id} />;
  }
  else if (basePath.startsWith('/gruppi-fci/')) {
    const group = Number(basePath.slice('/gruppi-fci/'.length));
    content = <FciGroupPage group={group} />;
  }
  else if (basePath === '/razze') content = <BreedIndexPage />;
  else if (basePath === '/chi-siamo') content = <AboutPage />;
  else if (basePath.startsWith('/razze/')) {
    const slug = basePath.slice('/razze/'.length);
    content = <BreedPage slug={slug} />;
  }
  else if (basePath === '/scegliere-allevatore') content = <BreederGuidePage />;
  else if (basePath === '/impara') content = <ImparaHomePage />;
  else if (basePath === '/impara/esercizi') content = <FieldPracticePage />;
  else if (basePath.startsWith('/impara/esercizi/')) content = <FieldPracticePage key={basePath} slug={basePath.slice('/impara/esercizi/'.length)} />;
  else if (basePath.startsWith('/impara/stage-1/')) {
    const slug = basePath.slice('/impara/stage-1/'.length);
    content = <ImparaLessonPage slug={slug} />;
  }
  else if (basePath === '/prima-del-cane') content = <BeforeDogPage />;
  else if (basePath === '/become-a-pro') content = <BecomeProPage />;
  else if (basePath === '/privacy') content = <PrivacyPage />;
  else if (basePath === '/terms') content = <TermsPage />;
  else if (basePath === '/cookies') content = <CookiePage />;
  else if (basePath === '/professional-terms') content = <ProfessionalTermsPage />;
  else if (basePath === '/ranking') content = <RankingPage />;
  else if (basePath === '/contact') content = <ContactPage />;
  else if (basePath === '/account/centre-agenda') content = <CentreAgendaPage />;
  else if (basePath === '/account/centres') content = <CentreCollaborationsPage />;
  else if (basePath === '/account/contacts') content = <AccountContactsPage />;
  else if (basePath === '/admin') content = <AdminDashboard />;
  else if (basePath === '/owner') content = <OwnerDashboard />;
  else if (basePath === '/owner/relationships' && continuityEnabled) content = <ContinuityPage professional={false} />;
  else if (basePath === '/owner/bookings') content = <OwnerBookings />;
  else if (basePath === '/owner/subscriptions') content = <SubscriptionsPage />;
  else if (basePath === '/owner/passes') content = <PassesPage />;
  else if (basePath === '/owner/dogs') content = <DogsPage />;
  else if (basePath.startsWith('/owner/dogs/')) {
    const id = basePath.slice('/owner/dogs/'.length);
    content = <DogDetailPage id={id} />;
  }
  else if (basePath === '/pro') content = <ProDashboard />;
  else if (basePath === '/pro/archive' && continuityEnabled) content = <ContinuityPage professional />;
  else if (basePath === '/pro/bookings') content = <ProBookings />;
  else if (basePath === '/pro/team') content = <ProTeam />;
  else if (basePath === '/pro/calendar') content = <ProCalendar />;
  else if (basePath === '/pro/subscriptions') content = <SubscriptionsPage professional />;
  else if (basePath === '/pro/passes') content = <PassesPage professional />;
  else if (basePath === '/pro/crm') content = <ProCRM />;
  else if (basePath === '/pro/analytics') content = <ProAnalytics />;
  else if (basePath === '/pro/settings') content = <ProSettings />;
  else content = <NotFoundPage />;

  const inStudio = (isProRoute && ['professional', 'admin'].includes(profile?.role || '')) ||
    (profile?.role === 'professional' && ['/account/centres', '/account/centre-agenda'].includes(basePath));
  const inOwner = isOwnerRoute || (profile?.role === 'owner' && isAccountRoute);
  const showFooter = !isProtectedRoute;

  return (
    <>
      {inOwner ? <OwnerAreaNav/> : !inStudio && <Navbar />}
      <ConnectionNotice />
      <PageErrorBoundary key={`${user?.id || 'visitor'}:${basePath}`}>
      <Suspense fallback={<PageLoading />}>
        {content}
      </Suspense>
      </PageErrorBoundary>
      <Chatbot key={user?.id || 'visitor'} />
      {showFooter ? <Footer /> : <AccountLegalLinks />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
  <ThemeProvider>
    <RouterProvider>
      <PageMetadata />
      <AppShell />
    </RouterProvider>
  </ThemeProvider>
</AuthProvider>
  );
}

export default App;
