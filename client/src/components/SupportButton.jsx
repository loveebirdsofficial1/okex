import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import api from '../lib/api';

export default function SupportButton() {
  const [link, setLink] = useState('https://t.me/OkExchangeSupportBot');

  useEffect(() => {
    let alive = true;
    api.get('/settings/public')
      .then(({ data }) => {
        if (alive && data?.support_telegram) {
          setLink(`https://t.me/${String(data.support_telegram).replace(/^@/, '')}`);
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with support on Telegram"
      className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50 group flex items-center gap-2"
    >
      <span className="hidden sm:block text-xs font-semibold bg-[#141208] text-[#F3DC93] border border-[#D4AF37]/30 shadow-xl rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity">
        Chat with Support
      </span>
      <span className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#F0D887] via-[#D4AF37] to-[#B08A24] shadow-lg shadow-[#D4AF37]/30 hover:shadow-[#D4AF37]/50 hover:scale-105 transition-all flex items-center justify-center ring-1 ring-[#F6E39B]/40">
        <Send className="w-6 h-6 text-[#171204]" />
      </span>
    </a>
  );
}