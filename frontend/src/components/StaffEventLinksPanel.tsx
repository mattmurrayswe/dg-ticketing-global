import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Search } from 'lucide-react';
import { Language } from '../i18n/translations';

export interface StaffEventLinkItem {
  id: number;
  slug: string;
  title: string;
  subtitle?: string | null;
  date: string;
  city: string;
  location?: string | null;
  status?: string | null;
  organizer_id?: number | null;
  organizer_name?: string | null;
  organizer_organization?: string | null;
}

interface StaffEventLinksPanelProps {
  events: StaffEventLinkItem[];
  currentLang: Language;
}

const copyByLang: Record<
  Language,
  {
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    searchLabel: string;
    colEvent: string;
    colOrganizer: string;
    colDateCity: string;
    colLink: string;
    colActions: string;
    copy: string;
    copied: string;
    open: string;
    empty: string;
    countLabel: string;
  }
> = {
  pt: {
    heading: 'Links de Todos os Eventos',
    subtitle: 'Acesso rápido aos links de checkout e páginas públicas de todos os eventos da plataforma.',
    searchPlaceholder: 'Buscar por evento, cidade, slug ou organizador...',
    searchLabel: 'Filtrar eventos',
    colEvent: 'Evento',
    colOrganizer: 'Organizador',
    colDateCity: 'Data & Cidade',
    colLink: 'Link de Checkout',
    colActions: 'Ações',
    copy: 'Copiar Link',
    copied: 'Copiado!',
    open: 'Abrir',
    empty: 'Nenhum evento encontrado para este filtro.',
    countLabel: 'eventos',
  },
  en: {
    heading: 'All Event Links',
    subtitle: 'Quick access to checkout links and public pages for every event on the platform.',
    searchPlaceholder: 'Filter by event, city, slug, or organizer...',
    searchLabel: 'Filter events',
    colEvent: 'Event',
    colOrganizer: 'Organizer',
    colDateCity: 'Date & City',
    colLink: 'Checkout Link',
    colActions: 'Actions',
    copy: 'Copy Link',
    copied: 'Copied!',
    open: 'Open',
    empty: 'No events match this filter.',
    countLabel: 'events',
  },
  it: {
    heading: 'Link di Tutti gli Eventi',
    subtitle: 'Accesso rapido ai link di checkout e alle pagine pubbliche di tutti gli eventi della piattaforma.',
    searchPlaceholder: 'Filtra per evento, città, slug o organizzatore...',
    searchLabel: 'Filtra eventi',
    colEvent: 'Evento',
    colOrganizer: 'Organizzatore',
    colDateCity: 'Data & Città',
    colLink: 'Link Checkout',
    colActions: 'Azioni',
    copy: 'Copia Link',
    copied: 'Copiato!',
    open: 'Apri',
    empty: 'Nessun evento trovato per questo filtro.',
    countLabel: 'eventi',
  },
};

export const StaffEventLinksPanel: React.FC<StaffEventLinksPanelProps> = ({
  events,
  currentLang,
}) => {
  const c = copyByLang[currentLang];
  const [query, setQuery] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter((ev) =>
      [
        ev.title,
        ev.slug,
        ev.city,
        ev.organizer_name,
        ev.organizer_organization,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(q))
    );
  }, [events, query]);

  const handleCopy = (slug: string) => {
    const url = `${window.location.origin}/eventos/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  return (
    <div className="bg-[#0f1117] p-6 max-md:p-4 rounded-xl border border-[#1e222e] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              {c.heading}
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#151720] text-zinc-300 border border-[#1e222e]">
              {filteredEvents.length} {c.countLabel}
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">{c.subtitle}</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={c.searchLabel}
            placeholder={c.searchPlaceholder}
            className="w-full bg-[#0b0d12]/90 border border-[#262a36] rounded-md pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white transition"
          />
        </div>
      </div>

      {/* Mobile Stacked Event Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {filteredEvents.length === 0 ? (
          <div className="py-8 px-3 text-center text-zinc-500 text-xs font-sans">
            {c.empty}
          </div>
        ) : (
          filteredEvents.map((ev) => {
            const displayUrl = `digitalgarage.com.br/eventos/${ev.slug}`;
            const isCopied = copiedSlug === ev.slug;
            return (
              <div
                key={ev.id}
                className="p-4 rounded-xl bg-[#151720] border border-[#1e222e] space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-white">{ev.title}</div>
                    <div className="text-zinc-400 mt-0.5">
                      {ev.organizer_name || 'Digital Garage'}
                      {ev.organizer_organization ? ` · ${ev.organizer_organization}` : ''}
                    </div>
                  </div>
                  {ev.status && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#08090b] text-zinc-300 border border-[#1e222e] shrink-0">
                      {ev.status}
                    </span>
                  )}
                </div>

                <div className="font-mono text-[11px] text-zinc-400 space-y-1">
                  <div>{ev.date} · {ev.city}</div>
                  <Link
                    to={`/eventos/${ev.slug}`}
                    className="block text-zinc-300 hover:text-white underline underline-offset-4 decoration-zinc-700 break-all"
                  >
                    {displayUrl}
                  </Link>
                </div>

                <div className="pt-2 border-t border-[#1e222e] grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(ev.slug)}
                    aria-label={`${c.copy}: ${ev.title}`}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-[#08090b] border border-white/20 hover:border-white/40 text-xs font-bold text-white transition cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        <span>{c.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{c.copy}</span>
                      </>
                    )}
                  </button>
                  <Link
                    to={`/eventos/${ev.slug}`}
                    aria-label={`${c.open}: ${ev.title}`}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-[#0b0d12] border border-[#1e222e] hover:border-white/30 text-xs font-bold text-zinc-200 hover:text-white transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{c.open}</span>
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label={c.heading}
        className="hidden md:block overflow-x-auto"
      >
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-[#1e222e] text-zinc-400 uppercase text-[10px]">
              <th scope="col" className="py-3 px-3">
                {c.colEvent}
              </th>
              <th scope="col" className="py-3 px-3">
                {c.colOrganizer}
              </th>
              <th scope="col" className="py-3 px-3">
                {c.colDateCity}
              </th>
              <th scope="col" className="py-3 px-3">
                {c.colLink}
              </th>
              <th scope="col" className="py-3 px-3 text-right">
                {c.colActions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e222e] text-zinc-200">
            {filteredEvents.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 px-3 text-center text-zinc-500 font-sans"
                >
                  {c.empty}
                </td>
              </tr>
            ) : (
              filteredEvents.map((ev) => {
                const displayUrl = `digitalgarage.com.br/eventos/${ev.slug}`;
                const isCopied = copiedSlug === ev.slug;
                return (
                  <tr key={ev.id} className="hover:bg-[#151720]">
                    <td className="py-3 px-3 font-sans">
                      <div className="font-semibold text-white">{ev.title}</div>
                      {ev.status && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#151720] text-zinc-300 border border-[#1e222e]">
                          {ev.status}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-sans">
                      <div className="text-zinc-200">
                        {ev.organizer_name || 'Digital Garage'}
                      </div>
                      {ev.organizer_organization && (
                        <div className="text-[11px] text-zinc-500">
                          {ev.organizer_organization}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="text-zinc-200">{ev.date}</div>
                      <div className="text-[11px] text-zinc-500">{ev.city}</div>
                    </td>
                    <td className="py-3 px-3">
                      <Link
                        to={`/eventos/${ev.slug}`}
                        className="text-zinc-300 hover:text-white underline underline-offset-4 decoration-zinc-700 hover:decoration-white transition break-all"
                      >
                        {displayUrl}
                      </Link>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopy(ev.slug)}
                          aria-label={`${c.copy}: ${ev.title}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-[#15171e] border border-white/20 hover:border-white/40 text-[11px] font-bold text-white transition cursor-pointer whitespace-nowrap"
                        >
                          {isCopied ? (
                            <>
                              <Check
                                className="w-3.5 h-3.5 text-emerald-400"
                                aria-hidden="true"
                              />
                              <span>{c.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{c.copy}</span>
                            </>
                          )}
                        </button>
                        <Link
                          to={`/eventos/${ev.slug}`}
                          aria-label={`${c.open}: ${ev.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#0b0d12] border border-[#1e222e] hover:border-white/30 text-[11px] font-bold text-zinc-300 hover:text-white transition whitespace-nowrap"
                        >
                          <ExternalLink
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          <span>{c.open}</span>
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
