import { useState, useEffect } from 'react';
import { LogIn, LogOut, User as UserIcon, Sparkles } from 'lucide-react';
import { Logo } from './components/Logo';
import { DocumentSeparator } from './components/DocumentSeparator';
import { HowItWorks } from './components/HowItWorks';
import { HeroSection } from './components/HeroSection';
import { ProFeaturesSection } from './components/ProFeaturesSection';
import { DownloadCounter } from './components/DownloadCounter';
import { CommentsSection } from './components/CommentsSection';
import { FeedbackForm } from './components/FeedbackForm';
import { AuthModal } from './components/AuthModal';
import { useAuth } from './contexts/AuthContext';

function App() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showApp, setShowApp] = useState(false);
  const { user, signOut, loading } = useAuth();

  useEffect(() => {
    if (user) {
      setShowApp(true);
    }
  }, [user]);

  const handleGetStarted = () => {
    if (user) {
      setShowApp(true);
      document.getElementById('app-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setShowAuthModal(true);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setShowApp(false);
  };

  return (
    <>
      <header className="bg-ink shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Logo />
              <div className="flex flex-col gap-0.5">
                <div className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span className="text-accent text-xs font-semibold" style={{ fontFamily: 'var(--font-mono)' }}>
                    BETA
                  </span>
                </div>
                <p className="text-white/80 text-xs" style={{ fontFamily: 'var(--font-mono)' }}>by Watermark One Tech</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {!loading && (
                <div className="flex items-center gap-2">
                  {user ? (
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="hidden sm:inline">Sign Out</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowAuthModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-accent text-accent-fg rounded-lg hover:bg-accent-hover transition font-semibold"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      <LogIn className="w-4 h-4" />
                      Sign In
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="bg-gray-50">
        <HeroSection onGetStarted={handleGetStarted} />

        <DownloadCounter />

        <div id="how-it-works">
          <HowItWorks />
        </div>

        {user && showApp && (
          <div id="app-section" className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto mb-8">
              <div className="bg-ink rounded-2xl p-6 text-white border-2 border-accent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
                      <UserIcon className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm opacity-80" style={{ fontFamily: 'var(--font-mono)' }}>Signed in as</p>
                      <p className="font-semibold" style={{ fontFamily: 'var(--font-body)' }}>{user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-80" style={{ fontFamily: 'var(--font-mono)' }}>FREE BETA ACCESS</p>
                    <p className="font-semibold" style={{ fontFamily: 'var(--font-display)' }}>Unlimited Use</p>
                  </div>
                </div>
              </div>
            </div>
            <DocumentSeparator />
          </div>
        )}

        <ProFeaturesSection onGetStarted={handleGetStarted} />

        <div id="feedback-section">
          <FeedbackForm />
        </div>

        <div id="comments-section">
          <CommentsSection />
        </div>
      </main>

      <footer className="bg-ink text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <img
              src="/WMOT_Full_Logo_Transparent_White_1000px.png"
              alt="Watermark One Technologies"
              className="h-12 w-auto mx-auto mb-4"
            />
            <p className="text-sm" style={{ fontFamily: 'var(--font-body)' }}>© 2026 Watermark One Technologies. All rights reserved.</p>
            <p className="text-xs text-gray-300 mt-2 font-light" style={{ fontFamily: 'var(--font-mono)' }}>Professional Document Processing Solutions</p>
          </div>
        </div>
      </footer>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </>
  );
}

export default App;
