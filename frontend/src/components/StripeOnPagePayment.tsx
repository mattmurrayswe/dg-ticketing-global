import React, { useEffect, useMemo, useState } from 'react';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { verifyOrderPayment } from '../services/api';
import { Language } from '../i18n/translations';

interface StripeOnPagePaymentProps {
  publishableKey: string;
  clientSecret: string;
  paymentIntentId: string;
  orderCode: string;
  totalFormatted: string;
  buyerName: string;
  buyerEmail: string;
  currentLang: Language;
  onPaymentConfirmed: (verifiedOrder: any) => void;
}

const stripePromiseCache = new Map<string, Promise<Stripe | null>>();
function getCachedStripePromise(pk: string): Promise<Stripe | null> {
  if (!stripePromiseCache.has(pk)) {
    stripePromiseCache.set(pk, loadStripe(pk));
  }
  return stripePromiseCache.get(pk)!;
}

const copy = {
  pt: {
    confirmBtn: 'Confirmar Pagamento',
    processing: 'Validando pagamento...',
    awaitingPix:
      'QR Code PIX ativo. Escaneie no app do seu banco — esta tela liberará seu ingresso automaticamente após a confirmação.',
    genericError: 'Não foi possível concluir o pagamento. Verifique os dados e tente novamente.',
    encrypted: 'Ambiente criptografado Stripe na própria página (PIX, Cartão, Apple Pay & Google Pay)',
  },
  en: {
    confirmBtn: 'Confirm Payment',
    processing: 'Confirming payment...',
    awaitingPix:
      'PIX QR Code active. Scan with your bank app — your official pass will unlock here automatically once paid.',
    genericError: 'Could not complete payment. Please verify your details and try again.',
    encrypted: 'Encrypted on-page Stripe checkout (PIX, Card, Apple Pay & Google Pay)',
  },
  it: {
    confirmBtn: 'Conferma Pagamento',
    processing: 'Conferma pagamento...',
    awaitingPix:
      'QR Code PIX attivo. Scansiona con la tua banca — il pass si sbloccherà automaticamente qui.',
    genericError: 'Impossibile completare il pagamento. Verifica i dati e riprova.',
    encrypted: 'Checkout crittografato Stripe in pagina (PIX, Carta, Apple Pay & Google Pay)',
  },
} as const;

const InnerStripePaymentForm: React.FC<{
  paymentIntentId: string;
  orderCode: string;
  totalFormatted: string;
  buyerName: string;
  buyerEmail: string;
  currentLang: Language;
  onPaymentConfirmed: (verifiedOrder: any) => void;
}> = ({
  paymentIntentId,
  orderCode,
  totalFormatted,
  buyerName,
  buyerEmail,
  currentLang,
  onPaymentConfirmed,
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const c = copy[currentLang];

  const [submitting, setSubmitting] = useState(false);
  const [awaitingAsyncConfirmation, setAwaitingAsyncConfirmation] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Poll backend when PIX / async action is pending so pass opens automatically without page reload
  useEffect(() => {
    if (!awaitingAsyncConfirmation || !orderCode || !paymentIntentId) return;

    let cancelled = false;
    const interval = setInterval(async () => {
      try {
        const res = await verifyOrderPayment(orderCode, {
          provider: 'stripe',
          payment_intent_id: paymentIntentId,
        });
        if (!cancelled && res?.payment_status === 'paid') {
          clearInterval(interval);
          setAwaitingAsyncConfirmation(false);
          onPaymentConfirmed(res);
        }
      } catch {
        // Keep polling silently while buyer completes PIX in bank app
      }
    }, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [awaitingAsyncConfirmation, orderCode, paymentIntentId, onPaymentConfirmed]);

  const handleConfirm = async () => {
    if (!stripe || !elements || submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: 'if_required',
        confirmParams: {
          return_url: `${window.location.origin}/success?order_code=${encodeURIComponent(
            orderCode
          )}&provider=stripe`,
          payment_method_data: {
            billing_details: {
              name: buyerName,
              email: buyerEmail,
            },
          },
        },
      });

      if (error) {
        setErrorMessage(error.message || c.genericError);
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        const verified = await verifyOrderPayment(orderCode, {
          provider: 'stripe',
          payment_intent_id: paymentIntent.id,
        });
        onPaymentConfirmed(verified);
        return;
      }

      if (
        paymentIntent?.status === 'requires_action' ||
        paymentIntent?.status === 'processing'
      ) {
        setAwaitingAsyncConfirmation(true);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || c.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#08090b] border border-[#262a36] p-4">
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </div>

      {awaitingAsyncConfirmation && (
        <div
          role="status"
          className="p-3.5 rounded-lg bg-[#151720] border border-white/30 text-xs text-zinc-200 flex items-start gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" aria-hidden="true" />
          <span>{c.awaitingPix}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="p-3 rounded-md bg-[#151720] border border-white/40 text-zinc-100 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-white shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleConfirm}
        disabled={submitting || !stripe || !elements}
        className="w-full underline underline-offset-4 decoration-zinc-700 border-2 border-[#1e222e] hover:border-white/40 rounded-md px-6 py-3 font-markazi text-2xl bg-gradient-to-tr from-black to-[#0f1117] hover:from-[#0f1117] hover:to-[#181b24] text-white transition inline-flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-h-[54px]"
      >
        {submitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>{c.processing}</span>
          </>
        ) : (
          <>
            <span>
              {c.confirmBtn} · {totalFormatted}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="text-[11px] font-mono text-zinc-400 flex items-center justify-center gap-1.5 text-center">
        <Lock className="w-3.5 h-3.5 text-zinc-300 shrink-0" aria-hidden="true" />
        <span>{c.encrypted}</span>
      </p>
    </div>
  );
};

export const StripeOnPagePayment: React.FC<StripeOnPagePaymentProps> = ({
  publishableKey,
  clientSecret,
  paymentIntentId,
  orderCode,
  totalFormatted,
  buyerName,
  buyerEmail,
  currentLang,
  onPaymentConfirmed,
}) => {
  const stripePromise = useMemo(
    () => getCachedStripePromise(publishableKey),
    [publishableKey]
  );

  const elementsOptions = useMemo(
    () => ({
      clientSecret,
      appearance: {
        theme: 'night' as const,
        variables: {
          colorPrimary: '#ffffff',
          colorBackground: '#0b0d12',
          colorText: '#ffffff',
          colorTextSecondary: '#a1a1aa',
          colorDanger: '#ffffff',
          borderRadius: '6px',
          fontFamily: 'Figtree, system-ui, -apple-system, sans-serif',
        },
        rules: {
          '.Input': {
            backgroundColor: '#0b0d12',
            border: '1px solid #262a36',
          },
          '.Input:focus': {
            border: '1px solid #ffffff',
            boxShadow: 'none',
          },
          '.Tab': {
            backgroundColor: '#0b0d12',
            border: '1px solid #1e222e',
          },
          '.Tab--selected': {
            backgroundColor: '#151720',
            border: '1px solid rgba(255,255,255,0.6)',
          },
        },
      },
    }),
    [clientSecret]
  );

  return (
    <Elements stripe={stripePromise} options={elementsOptions}>
      <InnerStripePaymentForm
        paymentIntentId={paymentIntentId}
        orderCode={orderCode}
        totalFormatted={totalFormatted}
        buyerName={buyerName}
        buyerEmail={buyerEmail}
        currentLang={currentLang}
        onPaymentConfirmed={onPaymentConfirmed}
      />
    </Elements>
  );
};
