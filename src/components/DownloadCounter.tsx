import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function DownloadCounter() {
  const [totalDownloads, setTotalDownloads] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDownloadCount();
  }, []);

  const fetchDownloadCount = async () => {
    try {
      const { count, error } = await supabase
        .from('downloads')
        .select('id', { count: 'exact', head: true });

      if (error) throw error;
      setTotalDownloads(count || 0);
    } catch (error) {
      console.error('Error fetching download count:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || totalDownloads < 100) return null;

  return (
    <div className="bg-ink-2 text-paper py-5 border-t border-paper/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-4">
        <Download className="w-5 h-5 text-accent" />
        <p style={{ fontFamily: 'var(--font-mono)' }} className="text-sm tracking-wide">
          <span className="text-accent font-semibold">{totalDownloads.toLocaleString()}</span> split files downloaded so far
        </p>
      </div>
    </div>
  );
}
