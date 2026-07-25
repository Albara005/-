// سكربت عام للصفحات اللي تحتاج فقط تبديل اللغة بدون منطق إضافي
import { initLangToggle } from "./site.js";

initLangToggle({ titleKey: document.body.dataset.titleKey });
