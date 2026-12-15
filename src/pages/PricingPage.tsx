import { Check, CheckCircle2, Info } from 'lucide-react';
import { useState } from 'react';
import { PRICING_PLANS } from '../data/catalog';
import type { TranslationDictionary } from '../i18n/translations';
import type { PageRoute, PlanId, UserProfile } from '../types';

interface PricingPageProps {
  t: TranslationDictionary;
  user: UserProfile | null;
  onSelectPlan: (planId: PlanId) => Promise<void>;
  onNavigate: (route: PageRoute) => void;
}

export function PricingPage({ t, user, onSelectPlan, onNavigate }: PricingPageProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [updatingPlan, setUpdatingPlan] = useState<PlanId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handlePlanClick = async (planId: PlanId) => {
    if (!user) {
      onNavigate('login');
      return;
    }
    setUpdatingPlan(planId);
    setToastMessage(null);
    try {
      await onSelectPlan(planId);
      setToastMessage(t.pricing.planUpdatedToast);
    } catch (error) {
      const code = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
      setToastMessage(
        code === 'PAYMENT_SETUP_REQUIRED'
          ? t.pricing.mvpBillingNoticeBody
          : code
      );
    } finally {
      setUpdatingPlan(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      {/* Header + Billing Toggle */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.pricing.heading}</h1>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            {t.pricing.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-xl border border-white/10 bg-[#10131F] p-1">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              billingCycle === 'monthly'
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.pricing.monthlyLabel}
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('annual')}
            className={`min-h-[38px] rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
              billingCycle === 'annual'
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.pricing.annualLabel} · {t.pricing.annualDiscountNote}
          </button>
        </div>
      </div>

      {/* Honest MVP Billing Notice */}
      <div className="rounded-2xl border border-cyan-500/25 bg-[#0E121E] p-5">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-white">
              {t.pricing.mvpBillingNoticeTitle}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              {t.pricing.mvpBillingNoticeBody}
            </p>
          </div>
        </div>
      </div>

      {toastMessage && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-4 text-sm text-cyan-100"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Tier Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {PRICING_PLANS.map((plan) => {
          const copy = t.plans[plan.id];
          const price =
            billingCycle === 'annual' ? plan.annualPriceUsd : plan.monthlyPriceUsd;
          const isCurrent = user?.planId === plan.id;

          return (
            <div
              key={plan.id}
              className={`flex flex-col justify-between rounded-2xl border p-6 sm:p-7 ${
                plan.recommended
                  ? 'border-cyan-400/50 bg-gradient-to-b from-violet-950/30 via-[#10131F] to-[#10131F]'
                  : 'border-white/10 bg-[#10131F]'
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-cyan-300">{copy.audience}</div>
                  <h2 className="text-xl font-bold text-white">{copy.name}</h2>
                  <p className="text-sm leading-relaxed text-slate-400">{copy.description}</p>
                </div>

                <div className="border-y border-white/10 py-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-4xl font-bold text-white">
                      ${price}
                    </span>
                    <span className="text-xs text-slate-400">{t.pricing.perMonth}</span>
                  </div>
                  {billingCycle === 'annual' && price > 0 && (
                    <div className="mt-1 text-xs text-slate-500">{t.pricing.billedAnnually}</div>
                  )}
                  <div className="mt-3 font-mono-num text-sm font-semibold text-cyan-300">
                    {plan.monthlyCredits.toLocaleString()} {t.pricing.creditsPerMonth}
                  </div>
                </div>

                <ul className="space-y-2.5 text-sm text-slate-300">
                  {copy.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || updatingPlan === plan.id}
                onClick={() => handlePlanClick(plan.id)}
                className={`mt-7 flex min-h-[44px] w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  isCurrent
                    ? 'border border-cyan-400/40 bg-cyan-500/10 text-cyan-200 cursor-default'
                    : plan.recommended
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:opacity-95'
                      : 'border border-white/15 bg-white/5 text-white hover:border-cyan-400/50 hover:bg-white/10'
                }`}
              >
                {!user
                  ? t.pricing.loginToSelectCta
                  : isCurrent
                    ? t.pricing.currentPlanCta
                    : t.pricing.selectPlanCta}
              </button>
            </div>
          );
        })}
      </div>

      {/* Comparison Matrix */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">{t.pricing.matrixHeading}</h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#10131F]">
          <table className="w-full min-w-[600px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="px-5 py-4 text-start font-medium">
                  {t.pricing.matrixFeatureCol}
                </th>
                {PRICING_PLANS.map((plan) => (
                  <th key={plan.id} className="px-5 py-4 text-start font-semibold text-white">
                    {t.plans[plan.id].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {t.pricing.matrixRows.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5 text-slate-300">{row.feature}</td>
                  {PRICING_PLANS.map((plan) => (
                    <td
                      key={plan.id}
                      className="px-5 py-3.5 font-mono-num text-xs font-medium text-slate-200"
                    >
                      {row.values[plan.id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
