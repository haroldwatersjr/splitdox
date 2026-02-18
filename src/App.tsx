import { useState, useEffect } from 'react';
import { LogIn, LogOut, User as UserIcon, Sparkles } from 'lucide-react';
import { DocumentSeparator } from './components/DocumentSeparator';
import { HowItWorks } from './components/HowItWorks';
import { HeroSection } from './components/HeroSection';
import { SplashScreen } from './components/SplashScreen';
import { ProFeaturesSection } from './components/ProFeaturesSection';
import { DownloadCounter } from './components/DownloadCounter';
import DownloadsSection from './components/DownloadsSection';
import { CommentsSection } from './components/CommentsSection';
import { FeedbackForm } from './components/FeedbackForm';
import { AuthModal } from './components/AuthModal';
import { StarRatingModal } from './components/StarRatingModal';
import { FeedbackBanner } from './components/FeedbackBanner';
import { useAuth } from './contexts/AuthContext';
import { hasUploadedFile, hasUsedTool } from './lib/interactionTracking';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showApp, setShowApp] = useState(false);
  const [showFeedbackBanner, setShowFeedbackBanner] = useState(false);
  const [showStarRating, setShowStarRating] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const { user, signOut, loading } = useAuth();

  useEffect(() => {
    const hasSeenSplash = sessionStorage.getItem('splashShown');
    if (hasSeenSplash) {
      setShowSplash(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setShowApp(true);
    }
  }, [user]);

  useEffect(() => {
    setShowComments(hasUsedTool());
    setShowFeedbackBanner(hasUploadedFile());

    const handleInteraction = () => {
      setShowComments(hasUsedTool());
      setShowFeedbackBanner(hasUploadedFile());
    };

    const handleFirstDownload = () => {
      const hasSkipped = localStorage.getItem('splitdox_rating_skipped');
      if (!hasSkipped) {
        setTimeout(() => {
          setShowStarRating(true);
        }, 1000);
      }
    };

    window.addEventListener('splitdox_interaction', handleInteraction);
    window.addEventListener('splitdox_first_download', handleFirstDownload);

    return () => {
      window.removeEventListener('splitdox_interaction', handleInteraction);
      window.removeEventListener('splitdox_first_download', handleFirstDownload);
    };
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    sessionStorage.setItem('splashShown', 'true');
  };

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

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <>
      <header className="bg-[#203167] shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/split-dox-main-transparent.png"
                alt="SplitDox"
                className="h-20 w-auto"
              />
              <div className="flex flex-col gap-0.5">
                <div className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C6A451]" />
                  <span className="text-[#C6A451] text-xs font-semibold" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                    BETA
                  </span>
                </div>
                <p className="text-white/80 text-xs" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>by Watermark One Tech</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {!loading && (
                <div className="flex items-center gap-2">
                  {user ? (
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="hidden sm:inline">Sign Out</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowAuthModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#C6A451] text-[#203167] rounded-lg hover:bg-[#d4b567] transition font-semibold"
                      style={{ fontFamily: "'Playfair Display', serif" }}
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

        <DownloadsSection onSignInRequired={() => setShowAuthModal(true)} />

        <div id="how-it-works">
          <HowItWorks />
        </div>

        {user && showApp && (
          <div id="app-section" className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto mb-8">
              <div className="bg-[#203167] rounded-2xl p-6 text-white border-2 border-[#C6A451]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#C6A451]/20 rounded-full flex items-center justify-center">
                      <UserIcon className="w-6 h-6 text-[#C6A451]" />
                    </div>
                    <div>
                      <p className="text-sm opacity-80" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Signed in as</p>
                      <p className="font-semibold" style={{ fontFamily: "'Lora', serif" }}>{user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs opacity-80" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>FREE BETA ACCESS</p>
                    <p className="font-semibold" style={{ fontFamily: "'Playfair Display', serif" }}>Unlimited Use</p>
                  </div>
                </div>
              </div>
            </div>
            <DocumentSeparator />
          </div>
        )}

        <ProFeaturesSection onGetStarted={handleGetStarted} />

        {showFeedbackBanner && <FeedbackBanner />}

        <div id="feedback-section">
          <FeedbackForm />
        </div>

        {showComments && (
          <div id="comments-section">
            <CommentsSection />
          </div>
        )}
      </main>

      <footer className="bg-[#203167] text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <img
              src="/WMOT_Full_Logo_Transparent_White_1000px.png"
              alt="Watermark One Technologies"
              className="h-12 w-auto mx-auto mb-4"
            />
            <p className="text-sm" style={{ fontFamily: "'Lora', serif" }}>© 2026 Watermark One Technologies. All rights reserved.</p>
            <p className="text-xs text-gray-300 mt-2 font-light" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>Professional Document Processing Solutions</p>
          </div>
        </div>
      </footer>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showStarRating && <StarRatingModal onClose={() => setShowStarRating(false)} />}
    </>
  );
}

export default App;
