import React, { useEffect, useState } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function DownloadCounter() {
  const BASE_COUNT = 407;
  const [totalDownloads, setTotalDownloads] = useState(BASE_COUNT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDownloadCount();
  }, []);

  const fetchDownloadCount = async () => {
    try {
      const { count, error } = await supabase
        .from('downloads')
        .select('*', { count: 'exact', head: true });

      if (error) throw error;
      setTotalDownloads(BASE_COUNT + (count || 0));
    } catch (error) {
      console.error('Error fetching download count:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#203167] text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-[#C6A451]/20 rounded-full flex items-center justify-center">
                <Download className="w-8 h-8 text-[#C6A451]" />
              </div>
            </div>
            <div>
              <div className="inline-block bg-[#C6A451] px-6 py-3 rounded-lg mb-4">
                <div className="text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {loading ? '...' : totalDownloads.toLocaleString()}
                </div>
              </div>
              <div className="text-sm text-gray-300" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                SplitDox™ <span className="text-[#C6A451]">Velocity</span> downloads
              </div>
            </div>
          </div>

          <div className="hidden md:block w-px h-16 bg-white/20"></div>

          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-[#C6A451]" />
            <p className="text-lg" style={{ fontFamily: "'Lora', serif" }}>
              Join thousands using SplitDox™ Beta
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
