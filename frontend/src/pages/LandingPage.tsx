import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Language, translations } from '../i18n/translations';
import { fetchEvents, CarMeetEvent } from '../services/api';
import { 
  Car, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Zap, 
  DollarSign, 
  Ticket, 
  CheckCircle2, 
  Share2, 
  Copy, 
  Check, 
  ExternalLink, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  CreditCard,
  QrCode,
  Users
} from 'lucide-react';

interface LandingPageProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
}

const RotationalGlobe: React.FC = () => (
  <div
    className="relative flex items-center justify-center overflow-hidden rounded-full bg-zinc-950 border border-zinc-800/80 shrink-0"
    style={{ width: 104, height: 104 }}
  >
    <div
      className="absolute inset-0 w-full h-full animate-globe-spin"
      style={{
        backgroundImage: "url('https://unpkg.com/three-globe/example/img/earth-dark.jpg')",
        backgroundSize: 'auto 100%',
        backgroundRepeat: 'repeat-x',
        filter: 'brightness(2.1) contrast(1.2) grayscale(1)',
      }}
    />
    <div className="absolute inset-0 rounded-full shadow-[inset_-19px_-19px_30px_rgba(0,0,0,0.9),inset_9px_9px_19px_rgba(255,255,255,0.2)] pointer-events-none" />
  </div>
);

export const LandingPage: React.FC<LandingPageProps> = ({ currentLang, onLanguageChange }) => {
  const t = translations[currentLang];
  const navigate = useNavigate();
  const [events, setEvents] = useState<CarMeetEvent[]>([]);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents().then((data) => setEvents(data));
  }, []);

  const handleCopyEventLink = (slug: string) => {
    const link = `${window.location.origin}/checkout?slug=${slug}`;
    navigator.clipboard.writeText(link);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#08090b] text-white flex flex-col font-sans">
      <Navbar currentLang={currentLang} onLanguageChange={onLanguageChange} />

      {/* Hero Section */}
      <section className="relative pt-[9.8rem] pb-[9.1rem] max-md:pt-14 max-md:pb-14 px-4 text-center overflow-hidden border-b border-[#1e222e] bg-gradient-to-b from-[#0d0e14] to-[#08090b]">
        {/* Neon Ambient Lighting */}
        {/* <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-dg-cyan/5 rounded-full blur-3xl pointer-events-none" /> */}

          <p className='font-markazi text-[1.7rem] max-md:text-xl text-zinc-400'>
            De GearHead para GearHead
          </p>
          <h1 className="text-4xl lg:text-5xl max-md:text-3xl font-medium font-markazi text-white tracking-wide mb-2 max-w-4xl mx-auto leading-tight">
            O Emissor de Ingressos dos Eventos Automotivos.
          </h1>
          <p className='font-markazi text-xl max-md:text-lg max-w-2xl mx-auto text-zinc-400 mb-2'>
            Repasses antecipados de pagamentos, encontre o publico que está procurando pelo seu evento, maior alcance para seu evento automotivo.
          </p>
          <Link
            className='font-markazi text-2xl underline underline-offset-4 max-md:inline-flex max-md:items-center max-md:min-h-[44px]'
            to={"/criar-evento"}
          >
              Criar Novo Evento
          </Link>

          <div className="flex flex-wrap items-center justify-center mt-8 pl-[450px] max-md:pl-0 max-md:gap-2">
            {/* Pagar.me Logo Card */}
            <div className="opacity-100 px-4 py-3.5 rounded-xl flex items-center justify-center cursor-pointer">
              <a className='cursor-pointer' href="http://pagar.me" target="_blank" rel="noopener noreferrer">
                <img
                  src="/pagarme-logo.svg"
                  alt="Pagar.me V5 PIX"
                  className="h-10 object-contain"
                />
              </a>
            </div>

            {/* Stripe Logo Card */}
            <div className="opacity-100 px-4 py-3.5 rounded-xl flex items-center justify-center cursor-pointer">
              <a className='cursor-pointer' href="http://stripe.com" target="_blank" rel="noopener noreferrer">
                <img
                  src="/stripe-logo.png"
                  alt="Stripe Payments"
                  className="h-10 object-contain"
                />
              </a>
            </div>

          </div>
      </section>

      {/* Vantagens Section */}
      <section className="pb-12 pt-14 px-32 max-md:px-4 max-md:py-10 space-y-16 max-md:space-y-10 bg-[#0f1117] border-b border-[#1e222e]">
        <div className='flex items-start justify-between gap-8 max-md:flex-col-reverse max-md:gap-5'>
          <div className='flex flex-col'>
            <h2 className='text-2xl'>
              Repasses Antecipados
            </h2>
            <p className='max-w-[600px] text-zinc-400'>
              Diversas Plataformas seguram sua arrecadação até após o dia do evento. Nosso Emissor conta com repasses antecipados. Assim você tem maior fluxo de caixa para investir em atrações, publicidade, divulgação e aumentar o valor dos seus ingressos e lotes.
            </p>
          </div>
          <RotationalGlobe />
        </div>
        <div className='flex flex-col w-full text-end max-md:text-left'>
          <h2 className='text-2xl -mb-3 max-md:mb-2'>
            Público GearHead
          </h2>
          <div className='w-full flex justify-end max-md:justify-start'>
            <p className='max-w-[650px] text-zinc-400'>
              A <img src="/dg-com-br.png" alt="digitalgarage.com.br" className="inline-block h-10 max-md:h-7 align-bottom pr-2 pl-1" /> é uma plataforma focada no mercado automotivo, temos classificados, aplicativo FIPE, ferramentas para intermediadores e lojistas automotivos, importação veicular. Ao emitir conosco você acessa um público altamente segmentado e interessado em Car Meets, expandido seu evento.
            </p>
          </div>
        </div>
        <div className='flex flex-col'>
          <h2 className='text-2xl'>
            Maior Alcance
          </h2>
          <p className='max-w-[650px] text-zinc-400'>
            Você receberá divulgação em nossos canais digitais. Nossos sites, plataformas, aplicativos, grupos de whatsapp, redes sociais apoiarão na divulgação do seu evento, aumentando seu alcance.
          </p>
        </div>
        <div className='text-center pt-6'>
          <Link className='underline underline-offset-4 decoration-zinc-700 border-2 border-[#1e222e] rounded-md px-6 py-2 font-markazi text-xl bg-gradient-to-tr from-black to-[#0f1117]' to="/criar-evento">
              Criar Novo Evento
          </Link>
        </div>
      </section>

      {/* Featured Events & Powered by Digital Garage Gallery */}
      <section className="border-b bg-[#0f1117] border-[#1e222e] flex flex-col lg:flex-row items-stretch justify-between">
        <div className="w-full lg:w-[59%] px-8 md:px-14 lg:px-16 max-md:px-4 pt-8 pb-12 flex flex-col">
          {/* Rotational Globe */}
          <div className="flex justify-start">
            <RotationalGlobe />
          </div>

          <div className="my-auto py-8 grid grid-cols-2 gap-x-2 gap-y-20 max-md:gap-x-4 max-md:gap-y-10 items-center">
            {[
              {
                name: 'IDOLZ',
                logo: '/idolz-logo.svg',
                lettering: null,
                location: 'Budapest, Hungary',
                url: 'https://www.instagram.com/idolz_official/',
              },
              {
                name: 'Capital Race',
                logo: '/capital-race-logo.webp',
                lettering: null,
                logoClass: 'max-h-14',
                location: 'Curitiba, Brazil',
                url: 'https://www.instagram.com/capitalrace',
              },
              {
                name: 'Players Shows',
                logo: '/players-logo.webp',
                lettering: null,
                logoClass: 'max-h-20',
                location: 'Goodwood, United Kingdom',
                url: 'https://www.instagram.com/players_shows',
              },
              {
                name: 'FuoriConcorso',
                logo: '/logo-fuoriconcorso.svg',
                lettering: '/lettering-fuoriconcorso.svg',
                location: 'Lake Como, Italy',
                url: 'https://www.instagram.com/fuoriconcorso/',
              },
            ].map((ev, idx) => {
              const logoContent = ev.logo ? (
                ev.lettering ? (
                  <div className="flex flex-col items-center gap-5">
                    <img
                      src={ev.logo}
                      alt={ev.name}
                      className="h-12 w-auto object-contain"
                    />
                    <img
                      src={ev.lettering}
                      alt={`${ev.name} lettering`}
                      className="h-3.5 w-auto object-contain"
                    />
                  </div>
                ) : (
                  <img
                    src={ev.logo}
                    alt={ev.name}
                    className={`${ev.logoClass || 'max-h-12'} w-auto object-contain`}
                  />
                )
              ) : (
                <div className="h-12 flex items-center justify-center text-xs font-mono text-zinc-600">
                  {ev.name}
                </div>
              );

              return (
                <div key={idx} className="flex flex-col items-center justify-center gap-2.5">
                  {ev.url ? (
                    <a href={ev.url} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition">
                      {logoContent}
                    </a>
                  ) : (
                    logoContent
                  )}
                  <span className="text-xs text-zinc-400 font-mono">
                    {ev.location}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <img
          className="w-full lg:w-[41%] object-cover max-md:max-h-72"
          src="/dg-photo-scanning.png"
          alt="Digital Garage Gate Scanning"
        />
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#050608] border-t border-[#1e222e] py-8 px-4 text-center text-xs text-zinc-500 font-mono">
        <div className="max-w-5xl mx-56 max-md:mx-0 max-md:max-w-none flex flex-wrap items-center justify-between gap-4 max-md:flex-col max-md:items-start max-md:gap-8">
          <div className="flex items-center gap-4 pt-8 max-md:pt-0 max-md:flex-wrap max-md:gap-2.5">
            <img src="/dg-com-br.png" alt="Digital Garage" className="h-12 max-md:h-8 w-auto object-contain" />
            <span className='text-zinc-400 text-5xl max-md:text-3xl font-[100] pb-1'>|</span>
            <h3 className='font-markazi text-white text-[1.6rem] pt-5 max-md:text-xl max-md:pt-1'>A Plataforma do GearHead</h3>
          </div>
          <div className="font-sans px-24 pt-4 max-md:px-0 max-md:pt-0">
            <h3 className='mb-2 text-start text-white text-xl'>+ Produtos</h3>
            <div className='pl-7 max-md:pl-0 flex flex-col text-start text-base font-bold underline underline-offset-1 max-md:gap-1.5'>
              <Link to="/privacy" className="w-full text-zinc-400 hover:text-white">Index</Link>
              <Link to="/terms" className="w-full text-zinc-400 hover:text-white">Classificados</Link>
              <Link to="/terms" className="w-full text-zinc-400 hover:text-white">Wanted</Link>
              <Link to="/terms" className="w-full text-zinc-400 hover:text-white">Intermediação</Link>
              <Link to="/terms" className="w-full text-zinc-400 hover:text-white">Landing Pages Autos</Link>
              <Link to="/terms" className="w-full text-zinc-400 hover:text-white">Classificados</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
