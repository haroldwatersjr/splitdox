import { useState, useEffect, useCallback, useRef } from 'react';
import { LogOut } from 'lucide-react';
import { Logo } from './components/Logo';
import { DocumentSeparator } from './components/DocumentSeparator';
import { HowItWorks } from './components/HowItWorks';
import { HeroSection } from './components/HeroSection';
import { ProFeaturesSection } from './components/ProFeaturesSection';
import { PricingSection } from './components/PricingSection';
import { SecuritySection } from './components/SecuritySection';
import { TrustBanner } from './components/TrustBanner';
import { ThankYouModal } from './components/ThankYouModal';
import { UsageBar } from './components/UsageBar';
import { DownloadCounter } from './components/DownloadCounter';
import { CommentsSection } from './components/CommentsSection';
import { FeedbackForm } from './components/FeedbackForm';
import { AuthModal } from './components/AuthModal';
import { NewPasswordModal } from './components/NewPasswordModal';
import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import { FREE_LIMIT, type Gate } from './lib/usage';
import { checkoutUrl, manageUrl, type Plan } from './lib/billing';

type AuthState = null | { startSignUp: boolean; reason?: string };

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function App() {
  const [auth, setAuth] = useState<AuthState>(null);
  const [blocked, setBlocked] = useState<Exclude<Gate, 'ok'> | null>(null);
  const { user, profile, signOut, loading, refreshProfile } = useAuth();
  const isPro = profile?.tier === 'pro';
  const manageLink = isPro && (profile?.plan === 'monthly' || profile?.plan === 'yearly') ? manageUrl(user?.email) : undefined;
  // The plan picked before signing up, so checkout opens without a second click.
  const [pendingPlan, setPendingPlan] = useState<Plan | null>(null);
  // /?sample=1 (the landing page button) runs the sample on arrival.
  const [sampleRequest, setSampleRequest] = useState(() => (new URLSearchParams(window.location.search).has('sample') ? 1 : 0));
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('sample')) return;
    window.history.replaceState(null, '', window.location.pathname);
    document.getElementById('tool')?.scrollIntoView();
  }, []);
  // Set when someone arrives from a password reset email (/#reset=...).
  const [resetToken, setResetToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('reset'));
  const [askReset, setAskReset] = useState(false);
  useEffect(() => {
    if (window.location.hash.startsWith('#reset=')) window.history.replaceState(null, '', window.location.pathname);
  }, []);
  const [justPaid, setJustPaid] = useState(() => new URLSearchParams(window.location.search).has('upgraded'));
  // Someone signing up in order to buy gets the order email instead of the welcome.
  const cameToBuy = useRef(false);
  useEffect(() => {
    if (!user || !profile || cameToBuy.current) return;
    if (profile.tier === 'basic' && !profile.welcome_sent_at) void supabase.functions.invoke('send-welcome');
  }, [user, profile]);
  const closeThanks = useCallback(() => {
    setJustPaid(false);
    window.history.replaceState(null, '', window.location.pathname);
    scrollToId('tool');
  }, []);

  // Stripe's payment notice can land a few seconds after the buyer returns, so keep checking briefly.
  useEffect(() => {
    if (!justPaid || !user || isPro) return;
    const timer = setInterval(refreshProfile, 3000);
    const stop = setTimeout(() => clearInterval(timer), 60000);
    return () => { clearInterval(timer); clearTimeout(stop); };
  }, [justPaid, user, isPro, refreshProfile]);

  const handleBlocked = (gate: Exclude<Gate, 'ok'>) => {
    setBlocked(gate);
    if (gate === 'need-account') {
      setAuth({ startSignUp: true, reason: `You've used your guest tries. Create a free account for ${FREE_LIMIT} packages.` });
    }
  };

  useEffect(() => {
    if (!pendingPlan || !user || !profile) return;
    setPendingPlan(null);
    if (profile.tier !== 'pro') window.location.assign(checkoutUrl(pendingPlan, user.id, user.email));
  }, [pendingPlan, user, profile]);

  const buy = (plan: Plan) => {
    if (!user) {
      cameToBuy.current = true;
      setPendingPlan(plan);
      setAuth({ startSignUp: true, reason: 'Create your account and you go straight to checkout.' });
      return;
    }
    window.location.assign(checkoutUrl(plan, user.id, user.email));
  };

  const navBtn = 'hidden md:inline text-sm font-medium text-ink/70 hover:text-accent-strong transition';

  return (
    <>
      <header className="bg-paper sticky top-0 z-40 border-b-2 border-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <a href="/" aria-label="SplitDox home" className="shrink-0"><Logo /></a>
          <nav className="flex items-center gap-3 sm:gap-6">
            <button className={navBtn} onClick={() => scrollToId('how-it-works')}>How it works</button>
            <button className={navBtn} onClick={() => scrollToId('pro')}>Coming soon</button>
            <button className={navBtn} onClick={() => scrollToId('security')}>Security</button>
            <button className={navBtn} onClick={() => scrollToId('pricing')}>Pricing</button>
            {manageLink && (
              <a href={manageLink} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap text-sm font-semibold text-ink underline underline-offset-4 hover:text-accent-strong transition">
                <span className="sm:hidden">Manage</span><span className="hidden sm:inline">Manage subscription</span>
              </a>
            )}
            {!loading && (user ? (
              <button
                onClick={async () => { await signOut(); }}
                className="flex items-center gap-2 px-4 py-2 border-2 border-ink text-ink hover:bg-ink hover:text-paper transition text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" /><span className="whitespace-nowrap">Sign out</span>
              </button>
            ) : (
              <>
                <button onClick={() => setAuth({ startSignUp: false })} className="whitespace-nowrap text-sm font-medium text-ink/80 hover:text-accent-strong transition">Sign in</button>
                <button
                  onClick={() => setAuth({ startSignUp: true })}
                  className="whitespace-nowrap px-3 sm:px-4 py-2 bg-ink text-paper font-bold text-sm hover:bg-ink-2 transition"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="sm:hidden">Start free</span><span className="hidden sm:inline">Get started free</span>
                </button>
              </>
            ))}
          </nav>
        </div>
      </header>

      <main className="bg-paper">
        <HeroSection
          onGetStarted={() => scrollToId('tool')}
          onTrySample={() => { setSampleRequest(n => n + 1); scrollToId('tool'); }}
        />
        <TrustBanner />

        <section id="tool" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-paper-2 border-b border-line scroll-mt-16">
          {blocked === 'need-pro' && (
            <div className="max-w-4xl mx-auto mb-6 p-5 bg-white border-2 border-accent">
              <p className="font-extrabold text-ink text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                You've used all {FREE_LIMIT} free packages.
              </p>
              <p className="text-muted mb-3">Go Pro for unlimited packages.</p>
              <button
                onClick={() => scrollToId('pricing')}
                className="px-5 py-2.5 bg-accent text-accent-fg font-bold hover:bg-accent-hover transition"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                See Pro pricing
              </button>
            </div>
          )}
          <DocumentSeparator
            sampleRequest={sampleRequest}
            onBlocked={handleBlocked}
            usage={!isPro && <UsageBar
              signedIn={!!user}
              email={user?.email}
              onSignUp={() => setAuth({ startSignUp: true })}
              onUpgrade={() => scrollToId('pricing')}
            />}
          />
        </section>

        <DownloadCounter />
        <HowItWorks />
        <ProFeaturesSection />
        <SecuritySection />
        <PricingSection
          onStartFree={() => scrollToId('tool')}
          onBuy={buy}
          isPro={isPro}
          manageLink={manageLink}
        />

        <div id="feedback-section"><FeedbackForm /></div>
        <div id="comments-section"><CommentsSection /></div>
      </main>

      <footer className="bg-ink text-paper py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-start mb-6">
            <img src="/splitdox-logo-light.png" alt="SplitDox" className="h-10 w-auto" />
            <sup className="text-[10px] font-semibold leading-none text-paper -ml-px mt-[10px]" aria-hidden="true">™</sup>
          </span>
          <p className="text-xs text-paper/50 mb-3" style={{ fontFamily: 'var(--font-mono)' }}>A product of</p>
          <img src="/WMOT_Full_Logo_Transparent_White_1000px.png" alt="Watermark One Technologies" className="h-10 w-auto mx-auto mb-4" />
          {!loading && (
            <p className="text-sm mb-4">
              {user && <span className="text-paper/60">Signed in as {user.email}. </span>}
              {manageLink && <a href={manageLink} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 hover:text-accent transition mr-4">Manage subscription</a>}
              <button
                onClick={async () => { if (user) await signOut(); else setAuth({ startSignUp: false }); }}
                className="font-semibold underline underline-offset-4 hover:text-accent transition"
              >
                {user ? 'Sign out' : 'Sign in'}
              </button>
            </p>
          )}
          <p className="text-sm">© 2026 Watermark One Technologies. All rights reserved.</p>
          <p className="text-xs text-paper/50 mt-2" style={{ fontFamily: 'var(--font-mono)' }}>SplitDox™ is a product of Watermark One Technologies</p>
        </div>
      </footer>

      {justPaid && !loading && <ThankYouModal isPro={isPro} signedIn={!!user} onClose={closeThanks} />}

      {resetToken && (
        <NewPasswordModal
          token={resetToken}
          onClose={() => setResetToken(null)}
          onRequestNew={() => { setResetToken(null); setAskReset(true); }}
        />
      )}

      {askReset && <AuthModal startForgot onClose={() => setAskReset(false)} />}

      {auth && (
        <AuthModal
          onClose={() => {
            setAuth(null);
            // Closed without signing in: forget the picked plan.
            supabase.auth.getSession().then(({ data }) => { if (!data.session) setPendingPlan(null); });
          }}
          startSignUp={auth.startSignUp}
          reason={auth.reason}
          onDone={() => setBlocked(null)}
        />
      )}
    </>
  );
}

export default App;
