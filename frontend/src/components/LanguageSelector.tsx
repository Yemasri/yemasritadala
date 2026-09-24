import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SupportedLanguage } from '../i18n/translations';

interface LanguageSelectorProps {
  variant?: 'dropdown' | 'pills';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  variant = 'dropdown',
  className = '' 
}) => {
  const { language, setLanguage, languages, currentLanguageOption } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (variant === 'pills') {
    return (
      <div className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}>
        <span className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
          <Globe className="w-3.5 h-3.5 text-honey-600" />
          Language:
        </span>
        {languages.map((l) => (
          <button
            key={l.code}
            onClick={() => setLanguage(l.code as SupportedLanguage)}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${
              language === l.code
                ? 'bg-honey-600 text-white shadow-xs scale-105'
                : 'bg-white text-slate-700 hover:bg-honey-50 border border-slate-200'
            }`}
          >
            <span>{l.nativeName}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 font-bold text-sm border border-slate-200 transition-all shadow-2xs"
        title="Change Language / भाषा बदलें"
      >
        <Globe className="w-4 h-4 text-honey-600" />
        <span>{currentLanguageOption.nativeName}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 border-b border-slate-100">
            Select Language
          </div>
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLanguage(l.code as SupportedLanguage);
                setIsOpen(false);
              }}
              className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between hover:bg-honey-50 transition-colors ${
                language === l.code ? 'font-black text-honey-900 bg-honey-50/60' : 'text-slate-700 font-semibold'
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{l.flag}</span>
                <span>{l.nativeName}</span>
                <span className="text-xs text-slate-400 font-normal">({l.name})</span>
              </div>
              {language === l.code && <Check className="w-4 h-4 text-honey-600" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
