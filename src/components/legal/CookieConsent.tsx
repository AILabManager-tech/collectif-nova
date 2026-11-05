"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

type CookieCategory = "essential" | "analytics" | "marketing";

interface ConsentState {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
}

const CONSENT_KEY = "collectif-nova-cookie-consent";
const CONSENT_CHANGE_EVENT = "cookie-consent-change";

const DEFAULT_CONSENT: ConsentState = {
  essential: true,
  analytics: false,
  marketing: false,
  timestamp: "",
};

export function useConsent() {
  const [consent, setConsent] = useState<ConsentState | null>(null);

  useEffect(() => {
    const readConsent = () => {
      const stored = localStorage.getItem(CONSENT_KEY);
      if (!stored) {
        setConsent(null);
        return;
      }
      try {
        setConsent(JSON.parse(stored));
      } catch {
        setConsent(null);
      }
    };
    readConsent();
    window.addEventListener("storage", readConsent);
    window.addEventListener(CONSENT_CHANGE_EVENT, readConsent);
    return () => {
      window.removeEventListener("storage", readConsent);
      window.removeEventListener(CONSENT_CHANGE_EVENT, readConsent);
    };
  }, []);

  const saveConsent = useCallback((newConsent: ConsentState) => {
    const withTimestamp = { ...newConsent, timestamp: new Date().toISOString() };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(withTimestamp));
    setConsent(withTimestamp);
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));

    if (typeof window !== "undefined" && window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: newConsent.analytics ? "granted" : "denied",
      });
    }
  }, []);

  const hasConsented = consent !== null;
  const isAnalyticsAllowed = consent?.analytics ?? false;
  const isMarketingAllowed = consent?.marketing ?? false;

  return { consent, saveConsent, hasConsented, isAnalyticsAllowed, isMarketingAllowed };
}

/**
 * Cookie consent banner compliant with Quebec's Law 25, with category toggles.
 * Dark theme (#0D0D0D bg) with violet (#7B61FF) accents for Collectif Nova.
 *
 * @component
 * @example
 * <CookieConsent />
 */
export function CookieConsent() {
  const { saveConsent, hasConsented } = useConsent();
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<ConsentState>(DEFAULT_CONSENT);

  if (hasConsented) return null;

  const handleAcceptAll = () => {
    saveConsent({ essential: true, analytics: true, marketing: true, timestamp: "" });
  };

  const handleRejectAll = () => {
    saveConsent({ essential: true, analytics: false, marketing: false, timestamp: "" });
  };

  const handleSavePreferences = () => {
    saveConsent({ ...preferences, essential: true, timestamp: "" });
  };

  const toggleCategory = (category: CookieCategory) => {
    if (category === "essential") return;
    setPreferences((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  return (
    <div
      role="dialog"
      aria-label="Gestion des témoins (cookies)"
      aria-modal="true"
      className="fixed bottom-0 left-0 right-0 z-[60] border-t border-gris-800/50 bg-noir-900/95 backdrop-blur-xl p-4 shadow-2xl shadow-noir-900/80 md:p-6"
    >
      <div className="mx-auto max-w-4xl">
        <div className="mb-4">
          <h2 className="mb-2 font-heading text-lg font-semibold text-gris-50">
            Gestion des témoins (cookies)
          </h2>
          <p className="text-sm text-gris-400">
            Nous utilisons des témoins pour améliorer votre expérience. Conformément à
            la <strong className="text-gris-200">Loi 25 du Québec</strong>, seuls les témoins essentiels sont
            actifs par défaut. Vous pouvez accepter ou refuser les témoins optionnels.
          </p>
        </div>

        {showDetails && (
          <div className="mb-4 space-y-3">
            <label className="flex items-center gap-3 rounded-xl bg-noir-700/60 border border-gris-800/30 p-3">
              <input
                type="checkbox"
                checked={true}
                disabled
                aria-label="Témoins essentiels (toujours actifs)"
                className="h-4 w-4 accent-violet-500"
              />
              <div>
                <span className="font-medium text-gris-100">Essentiels</span>
                <span className="ml-2 text-xs text-gris-400">(toujours actifs)</span>
                <p className="mt-1 text-xs text-gris-400">
                  Nécessaires au fonctionnement du site. Ne peuvent pas être désactivés.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-noir-700/60 border border-gris-800/30 p-3 hover:border-violet-500/30 transition-colors">
              <input
                type="checkbox"
                checked={preferences.analytics}
                onChange={() => toggleCategory("analytics")}
                aria-label="Témoins analytiques"
                className="h-4 w-4 accent-violet-500"
              />
              <div>
                <span className="font-medium text-gris-100">Analytiques</span>
                <p className="mt-1 text-xs text-gris-400">
                  Nous aident à comprendre comment les visiteurs utilisent le site (ex. : Google Analytics).
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-noir-700/60 border border-gris-800/30 p-3 hover:border-violet-500/30 transition-colors">
              <input
                type="checkbox"
                checked={preferences.marketing}
                onChange={() => toggleCategory("marketing")}
                aria-label="Témoins marketing"
                className="h-4 w-4 accent-violet-500"
              />
              <div>
                <span className="font-medium text-gris-100">Marketing</span>
                <p className="mt-1 text-xs text-gris-400">
                  Utilisés pour afficher des publicités pertinentes et mesurer leur efficacité.
                </p>
              </div>
            </label>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
          <button
            onClick={handleRejectAll}
            className="flex-1 rounded-xl bg-noir-700 border border-gris-800/50 px-4 py-2.5 text-sm font-medium text-gris-200 transition-colors hover:bg-noir-600 hover:border-gris-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-noir-900"
          >
            Tout refuser
          </button>

          {showDetails ? (
            <button
              onClick={handleSavePreferences}
              className="flex-1 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-noir-900"
            >
              Sauvegarder mes choix
            </button>
          ) : (
            <button
              onClick={() => setShowDetails(true)}
              className="flex-1 rounded-xl border border-violet-500/50 bg-transparent px-4 py-2.5 text-sm font-medium text-violet-400 transition-colors hover:bg-violet-500/10 hover:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-noir-900"
            >
              Personnaliser
            </button>
          )}

          <button
            onClick={handleAcceptAll}
            className="flex-1 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-noir-900"
          >
            Tout accepter
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-gris-400">
          Pour en savoir plus, consultez notre{" "}
          <Link
            href="/fr/politique-confidentialite"
            className="underline transition-colors hover:text-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            politique de confidentialité
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

export function CookieSettingsButton() {
  const handleOpen = () => {
    localStorage.removeItem(CONSENT_KEY);
    // Retire le consentement analytique en cours, puis rouvre le bandeau sans recharger la page.
    if (window.gtag) {
      window.gtag("consent", "update", { analytics_storage: "denied" });
    }
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  };

  return (
    <button
      onClick={handleOpen}
      className="text-xs text-gris-400 underline transition-colors hover:text-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
    >
      Gestion des témoins
    </button>
  );
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}
