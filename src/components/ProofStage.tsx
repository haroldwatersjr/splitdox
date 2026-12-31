import { ShieldCheck, FileText, Server, WifiOff } from 'lucide-react';

// Set this to a file in /public (e.g. '/security.mp4') to replace the animation with your video.
const VIDEO_SRC = '';

export function ProofStage() {
  return (
    <div className="bg-ink text-paper border-2 border-ink mb-14 grid lg:grid-cols-5">
      <div className="lg:col-span-3 p-6 sm:p-8">
        {VIDEO_SRC ? (
          <video className="w-full aspect-video" src={VIDEO_SRC} controls playsInline preload="metadata" />
        ) : (
          <div className="proof" role="img" aria-label="Your pages are split inside your computer. Nothing crosses to our server.">
            <div className="proof-device">
              <div className="proof-pages">
                <FileText /><FileText /><FileText />
                <span className="proof-scan" />
              </div>
              <p>Your computer</p>
            </div>
            <div className="proof-wall"><ShieldCheck className="proof-shield" /></div>
            <div className="proof-server">
              <Server />
              <p>Our server</p>
              <strong>0 bytes of your PDF</strong>
            </div>
          </div>
        )}
      </div>
      <div className="lg:col-span-2 p-6 sm:p-8 border-t lg:border-t-0 lg:border-l border-paper/20 flex flex-col justify-center">
        <WifiOff className="w-9 h-9 text-accent mb-4" aria-hidden="true" />
        <h3 className="text-2xl font-extrabold mb-3" style={{ fontFamily: 'var(--font-display)' }}>Don't take our word for it. Pull the plug.</h3>
        <ol className="list-decimal pl-5 space-y-2 text-paper/80">
          <li>Open this page.</li>
          <li>Turn off your Wi-Fi.</li>
          <li>Split a PDF. It still works.</li>
        </ol>
      </div>
    </div>
  );
}
