import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LanguageSelector } from './LanguageSelector';
import { Language, translations } from '../i18n/translations';
import { Ticket, BarChart2, Menu, X, Plus } from 'lucide-react';

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentLang, onLanguageChange }) => {
  const t = translations[currentLang];
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isCreateEventPage =
    location.pathname.startsWith('/criar-evento') ||
    location.pathname.startsWith('/create-event') ||
    location.pathname.startsWith('/organizer/signup');

  const isEventsActive =
    location.pathname.startsWith('/eventos-v2') ||
    location.pathname.startsWith('/events-v2') ||
    location.pathname.startsWith('/checkout');

  const isOrganizerActive =
    location.pathname.startsWith('/organizer') && !isCreateEventPage;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 bg-[#08090b]/95 backdrop-blur-md border-b border-[#1e222e] px-4 lg:px-8 py-4 max-md:py-3 max-md:pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="relative max-w-7xl mx-auto flex items-center justify-between gap-4 max-md:gap-2">
        
        {/* High-Resolution Ultra-HD Brand Logo (1915x1105) */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <img
            src="/dg-com-br.png"
            alt="Digital Garage"
            className="h-7 sm:h-9 md:h-11 w-auto object-contain"
          />
        </Link>

        {/* Central Create Event Button (Desktop/Laptop unchanged) */}
        {!isCreateEventPage && (
          <Link
            to="/criar-evento"
            className="hidden md:inline-flex md:absolute md:left-[46%] md:-translate-x-1/2 items-center px-5 py-2 rounded text-xs font-bold transition-all bg-[#15171e] hover:bg-[#1b1e28] text-white border border-white/30 hover:border-white/50"
          >
            <span>{t.navCreateEvent}</span>
          </Link>
        )}

        {/* Desktop/Laptop Navigation Links (unchanged >= 768px) */}
        <nav className="hidden md:flex items-center gap-0.5 min-w-0" aria-label="Primary">
          <Link
            to="/eventos-v2"
            aria-current={isEventsActive ? 'page' : undefined}
            className={`px-2 py-2 rounded text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              isEventsActive
                ? 'bg-[#15171e] text-white border border-white/30' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.navCarMeets}</span>
          </Link>

          <Link
            to="/organizer"
            aria-current={isOrganizerActive ? 'page' : undefined}
            className={`px-2 py-2 rounded text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
              isOrganizerActive
                ? 'bg-[#15171e] text-white border border-white/30' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.navOrganizer}</span>
          </Link>

          {/* Language Selector */}
          <div className="ml-1 shrink-0">
            <LanguageSelector currentLang={currentLang} onLanguageChange={onLanguageChange} />
          </div>
        </nav>

        {/* Mobile Controls (< 768px) */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <LanguageSelector currentLang={currentLang} onLanguageChange={onLanguageChange} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="dg-mobile-nav"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded bg-[#12141a] border border-[#1e222e] text-zinc-200 hover:text-white hover:border-white/30 transition cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer (< 768px) */}
      {mobileMenuOpen && (
        <nav
          id="dg-mobile-nav"
          aria-label="Mobile Navigation"
          className="md:hidden mt-3 pt-3 border-t border-[#1e222e] flex flex-col gap-2"
        >
          <Link
            to="/eventos-v2"
            aria-current={isEventsActive ? 'page' : undefined}
            onClick={() => setMobileMenuOpen(false)}
            className={`min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2.5 ${
              isEventsActive
                ? 'bg-[#15171e] text-white border border-white/30'
                : 'text-zinc-300 hover:text-white bg-[#0f1117] border border-[#1e222e]'
            }`}
          >
            <Ticket className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.navCarMeets}</span>
          </Link>

          {!isCreateEventPage && (
            <Link
              to="/criar-evento"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2.5 bg-[#15171e] hover:bg-[#1b1e28] text-white border border-white/30"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.navCreateEvent}</span>
            </Link>
          )}

          <Link
            to="/organizer"
            aria-current={isOrganizerActive ? 'page' : undefined}
            onClick={() => setMobileMenuOpen(false)}
            className={`min-h-[44px] px-3.5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2.5 ${
              isOrganizerActive
                ? 'bg-[#15171e] text-white border border-white/30'
                : 'text-zinc-300 hover:text-white bg-[#0f1117] border border-[#1e222e]'
            }`}
          >
            <BarChart2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.navOrganizer}</span>
          </Link>
        </nav>
      )}
    </header>
  );
};
