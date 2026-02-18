import { Download, Monitor, Apple, Package, Lock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

type Platform = 'windows' | 'mac' | 'linux' | 'unknown';

interface DownloadOption {
  platform: Platform;
  name: string;
  icon: typeof Monitor;
  filename: string;
  size: string;
}

const downloadOptions: DownloadOption[] = [
  {
    platform: 'windows',
    name: 'Windows',
    icon: Monitor,
    filename: 'SplitDox-Setup.exe',
    size: '~15 MB',
  },
  {
    platform: 'mac',
    name: 'macOS',
    icon: Apple,
    filename: 'SplitDox.dmg',
    size: '~12 MB',
  },
  {
    platform: 'linux',
    name: 'Linux',
    icon: Package,
    filename: 'SplitDox.deb',
    size: '~10 MB',
  },
];

function detectOS(): Platform {
  const userAgent = window.navigator.userAgent.toLowerCase();

  if (userAgent.includes('win')) return 'windows';
  if (userAgent.includes('mac')) return 'mac';
  if (userAgent.includes('linux')) return 'linux';

  return 'unknown';
}

interface DownloadsSectionProps {
  onSignInRequired?: () => void;
}

export default function DownloadsSection({ onSignInRequired }: DownloadsSectionProps) {
  const [detectedOS, setDetectedOS] = useState<Platform>('unknown');
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    setDetectedOS(detectOS());
  }, []);

  const handleDownload = async (filename: string, platform: string) => {
    if (!user) {
      onSignInRequired?.();
      return;
    }

    try {
      setDownloading(filename);
      setError(null);

      const { data: fileList, error: listError } = await supabase.storage
        .from('installers')
        .list('', { search: filename });

      if (listError) {
        throw new Error('Unable to access downloads. Please try again later.');
      }

      if (!fileList || fileList.length === 0) {
        throw new Error('Installer file not available yet. Please check back soon!');
      }

      const { data } = supabase.storage
        .from('installers')
        .getPublicUrl(filename);

      const { error: insertError } = await supabase
        .from('downloads')
        .insert([{ platform }]);

      if (insertError) {
        console.error('Failed to track download:', insertError);
      }

      window.location.href = data.publicUrl;
    } catch (error) {
      console.error('Download error:', error);
      setError(error instanceof Error ? error.message : 'Download failed. Please try again.');
    } finally {
      setTimeout(() => setDownloading(null), 2000);
    }
  };

  const recommendedDownload = downloadOptions.find(
    (opt) => opt.platform === detectedOS
  );
  const otherDownloads = downloadOptions.filter(
    (opt) => opt.platform !== detectedOS
  );

  return (
    <section className="py-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Desktop Apps</h2>
          <p className="text-xl text-gray-600">
            Download for Windows, macOS, or Linux
          </p>
          {!user && (
            <div className="mt-6 inline-block bg-blue-50 border border-blue-200 rounded-lg px-6 py-3">
              <p className="text-sm text-blue-900 font-medium">
                Create a free account to download
              </p>
            </div>
          )}
          {error && (
            <div className="mt-6 inline-block bg-red-50 border border-red-200 rounded-lg px-6 py-3">
              <p className="text-sm text-red-900 font-medium">
                {error}
              </p>
            </div>
          )}
        </div>

        {recommendedDownload && (
          <div className="mb-8">
            <p className="text-sm text-gray-500 mb-3 text-center">
              Recommended for your device
            </p>
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-8 text-white shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-white/20 p-4 rounded-lg">
                    <recommendedDownload.icon size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold mb-1">
                      {recommendedDownload.name}
                    </h3>
                    <p className="text-blue-100">
                      {recommendedDownload.filename} ({recommendedDownload.size})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    handleDownload(
                      recommendedDownload.filename,
                      recommendedDownload.platform
                    )
                  }
                  disabled={downloading === recommendedDownload.filename}
                  className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {downloading === recommendedDownload.filename ? (
                    'Downloading...'
                  ) : !user ? (
                    <>
                      <Lock size={20} />
                      Sign Up to Download
                    </>
                  ) : (
                    <>
                      <Download size={20} />
                      Download
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {otherDownloads.length > 0 && (
            <p className="text-sm text-gray-500 mb-3 text-center">
              Other platforms
            </p>
          )}
          {otherDownloads.map((option) => (
            <div
              key={option.platform}
              className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <option.icon size={24} className="text-gray-700" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{option.name}</h3>
                    <p className="text-gray-600 text-sm">
                      {option.filename} ({option.size})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDownload(option.filename, option.platform)}
                  disabled={downloading === option.filename}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {downloading === option.filename ? (
                    'Downloading...'
                  ) : !user ? (
                    <>
                      <Lock size={18} />
                      Sign Up
                    </>
                  ) : (
                    <>
                      <Download size={18} />
                      Download
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 p-6 bg-blue-50 rounded-lg">
          <h3 className="font-semibold mb-2 text-blue-900">
            System Requirements
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>Windows 10/11 (64-bit)</li>
            <li>macOS 10.15 or later</li>
            <li>Linux (Debian-based distributions)</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
