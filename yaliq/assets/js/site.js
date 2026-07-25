// منطق مشترك بين كل صفحات الموقع: تبديل اللغة (عربي/إنجليزي) وتطبيقها
import { applyLanguage, getStoredLang } from "./i18n.js";

function detectInitialLang() {
  const stored = getStoredLang();
  if (stored === "ar" || stored === "en") return stored;
  return "ar"; // العربية هي اللغة الافتراضية للموقع
}

/**
 * يهيّئ زر تبديل اللغة ويطبّق اللغة الحالية على الصفحة.
 * @param {{ titleKey?: string, onChange?: (lang: string) => void }} options
 * @returns {{ getLang: () => string }}
 */
export function initLangToggle(options = {}) {
  let lang = detectInitialLang();
  const toggle = document.getElementById("lang-toggle");

  applyLanguage(lang, { titleKey: options.titleKey });
  if (options.onChange) options.onChange(lang);

  if (toggle) {
    toggle.addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      applyLanguage(lang, { titleKey: options.titleKey });
      if (options.onChange) options.onChange(lang);
    });
  }

  const footerYear = document.getElementById("footer-year");
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  return {
    getLang: () => lang
  };
}
