import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { TranslationDictionary } from '../i18n/translations';
import { dataService } from '../services/dataService';
import type { Language, PageRoute, UserProfile } from '../types';

interface AuthPageProps {
  mode: 'login' | 'register';
  t: TranslationDictionary;
  lang: Language;
  onSuccess: (user: UserProfile) => void;
  onSwitchMode: (route: Extract<PageRoute, 'login' | 'register'>) => void;
}

export function AuthPage({ mode, t, lang, onSuccess, onSwitchMode }: AuthPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const resolveAuthErrorMessage = (err: unknown): string => {
    const code = err instanceof Error ? err.message : '';
    switch (code) {
      case 'INVALID_CREDENTIALS':
        return t.auth.errors.invalidCredentials;
      case 'EMAIL_EXISTS':
        return t.auth.errors.emailExists;
      case 'EMAIL_NOT_CONFIRMED':
        return t.auth.errors.emailNotConfirmed;
      case 'WEAK_PASSWORD':
        return t.auth.errors.weakPassword;
      case 'RATE_LIMITED':
        return t.auth.errors.rateLimited;
      case 'INVALID_SUPABASE_CONFIG':
        return t.auth.errors.invalidSupabaseConfig;
      case 'SECRET_KEY_NOT_ALLOWED':
        return t.auth.errors.secretKeyNotAllowed;
      case 'NETWORK_ERROR':
        return t.auth.errors.networkError;
      default:
        return t.auth.errors.generic;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setConfirmationSent(false);

    const trimmedEmail = email.trim();
    if (isRegister && fullName.trim().length < 2) {
      setErrorMessage(t.auth.errors.emptyName);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage(t.auth.errors.invalidEmail);
      return;
    }
    if (password.length < 6) {
      setErrorMessage(t.auth.errors.shortPassword);
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        const result = await dataService.registerUser({
          fullName,
          email: trimmedEmail,
          password,
          preferredLanguage: lang,
        });
        if (result.confirmationRequired) {
          setConfirmationSent(true);
          return;
        }
        if (result.user) {
          onSuccess(result.user);
        }
      } else {
        const profile = await dataService.loginUser({
          email: trimmedEmail,
          password,
        });
        onSuccess(profile);
      }
    } catch (err) {
      setErrorMessage(resolveAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setErrorMessage(null);
    setConfirmationSent(false);
    setSubmitting(true);
    try {
      const demoUser = await dataService.loginDemoWorkspace(lang);
      onSuccess(demoUser);
    } catch (err) {
      setErrorMessage(resolveAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#10131F] p-6 sm:p-8">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">
            {isRegister ? t.auth.registerTitle : t.auth.loginTitle}
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            {isRegister ? t.auth.registerSubtitle : t.auth.loginSubtitle}
          </p>
        </div>

        {confirmationSent && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-3.5 text-sm text-cyan-100"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <div className="space-y-1">
              <div className="font-semibold text-white">{t.auth.confirmationRequiredTitle}</div>
              <p className="text-xs leading-relaxed text-cyan-100/80">
                {t.auth.confirmationRequiredBody}
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isRegister && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="block text-sm font-medium text-slate-200">
                {t.auth.fullNameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.auth.fullNamePlaceholder}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-sm font-medium text-slate-200">
              {t.auth.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.auth.emailPlaceholder}
              className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-sm font-medium text-slate-200">
              {t.auth.passwordLabel}
            </label>
            <div className="relative">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="h-11 w-full rounded-xl border border-white/15 bg-[#090B12] px-3.5 pe-11 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-slate-400 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {isRegister ? t.auth.registerButton : t.auth.loginButton}
          </button>
        </form>

        <div className="mt-6 border-t border-white/10 pt-5 space-y-2.5">
          <button
            type="button"
            disabled={submitting}
            onClick={handleDemoLogin}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-400/50 hover:bg-white/10 disabled:opacity-60"
          >
            {t.auth.demoAccessButton}
          </button>
          <p className="text-xs leading-relaxed text-slate-400 text-center">
            {t.auth.demoAccessNote}
          </p>
        </div>

        <div className="mt-6 text-center text-sm text-slate-400">
          <span>{isRegister ? t.auth.hasAccountText : t.auth.noAccountText} </span>
          <button
            type="button"
            onClick={() => {
              setErrorMessage(null);
              setConfirmationSent(false);
              onSwitchMode(isRegister ? 'login' : 'register');
            }}
            className="font-semibold text-cyan-300 hover:text-cyan-200 underline-offset-4 hover:underline"
          >
            {isRegister ? t.auth.goToLogin : t.auth.goToRegister}
          </button>
        </div>
      </div>
    </div>
  );
}
