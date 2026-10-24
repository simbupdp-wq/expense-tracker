import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export default function GlassSelect({ options = [], value, onChange, placeholder = 'Select...' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => { document.removeEventListener('mousedown', handler); document.removeEventListener('touchstart', handler); };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-black/10 dark:border-white/12 bg-black/3 dark:bg-white/5 text-sm text-gray-800 dark:text-gray-100 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition-all duration-200 min-h-[44px]"
      >
        <span className={value ? 'text-gray-800 dark:text-gray-100' : 'text-gray-400'}>{value || placeholder}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-1.5 w-full rounded-xl border border-black/8 dark:border-white/10 bg-white dark:bg-[#181818] shadow-xl overflow-hidden"
          role="listbox"
          style={{ animation: 'dropIn 0.15s ease-out' }}
        >
          <style>{`@keyframes dropIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }`}</style>
          <div className="max-h-56 overflow-y-auto py-1" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,0,0,0.15) transparent' }}>
            {options.map((opt) => (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={value === opt}
                onClick={() => { onChange(opt); setOpen(false); }}
                className={`w-full text-left px-4 py-3 text-sm transition-all duration-150 min-h-[44px] ${
                  value === opt
                    ? 'bg-green-50 dark:bg-green-500/12 text-green-700 dark:text-green-400 font-medium'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/6 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
