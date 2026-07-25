// نصائح تنسيق الملابس لكل نمط قوام — محتوى ثابت ثنائي اللغة
export const recommendations = {
  hourglass: {
    ar: {
      recommended: [
        "قصّات تبرز خط الخصر مثل الأحزمة والقمصان المشدودة قليلًا",
        "ملابس بخط A أو Fit & Flare تحافظ على تناسق الأعلى والأسفل",
        "أقمشة تسقط بشكل طبيعي على الجسم بدل الأقمشة الواسعة جدًا"
      ],
      avoid: [
        "القصّات الواسعة جدًا اللي تخفي خط الخصر بالكامل",
        "الطبقات الكثيرة حول الوسط اللي تكسر التناسق"
      ]
    },
    en: {
      recommended: [
        "Waist-defining cuts like belts and slightly fitted tops",
        "A-line or fit-and-flare pieces that balance top and bottom",
        "Fabrics that drape naturally instead of very boxy shapes"
      ],
      avoid: [
        "Overly oversized cuts that hide the waistline completely",
        "Heavy layering around the midsection that breaks the balance"
      ]
    }
  },
  pear: {
    ar: {
      recommended: [
        "تفاصيل عند الأعلى مثل الأكمام المنفوشة أو الياقات اللافتة توازن القوام",
        "ألوان وأنماط فاتحة أو بارزة في الجزء العلوي",
        "قصّات A-line في الأسفل تسقط بانسيابية"
      ],
      avoid: [
        "الجيوب الكبيرة أو التفاصيل اللافتة عند منطقة الورك",
        "الأقمشة اللي تضيف حجم إضافي في الأسفل فقط"
      ]
    },
    en: {
      recommended: [
        "Statement details up top — puffed sleeves or bold collars — to balance proportions",
        "Lighter or eye-catching colors and patterns on top",
        "A-line bottoms that flow smoothly"
      ],
      avoid: [
        "Large pockets or bold details around the hip area",
        "Fabrics that add extra bulk only at the bottom"
      ]
    }
  },
  invertedTriangle: {
    ar: {
      recommended: [
        "قصّات بسيطة عند الكتف مثل الياقة V أو الأكمام الناعمة",
        "تفاصيل أو ألوان لافتة في الأسفل لموازنة الأعلى",
        "بناطيل أو تنانير بقصة موزّعة توازن عرض الكتف"
      ],
      avoid: [
        "الأكتاف المبطّنة أو التفاصيل الكبيرة عند الكتف",
        "الياقات العريضة جدًا اللي تزيد عرض الأعلى"
      ]
    },
    en: {
      recommended: [
        "Simple shoulder lines like a V-neck or soft sleeves",
        "Bolder colors or details on the bottom to balance the top",
        "Pants or skirts with a bit of volume to balance shoulder width"
      ],
      avoid: [
        "Shoulder pads or bulky shoulder details",
        "Very wide collars that add width up top"
      ]
    }
  },
  rectangle: {
    ar: {
      recommended: [
        "أحزمة أو تفاصيل عند الخصر لإضافة تعريف للقوام",
        "طبقات وتراكيب (Layering) تضيف أبعاد للإطلالة",
        "قصّات Peplum أو Wrap تخلق إحساس بالانحناءات"
      ],
      avoid: [
        "القصّات المستقيمة تمامًا من الأعلى للأسفل بدون أي تفاصيل",
        "الأقمشة الثقيلة جدًا اللي تخفي أي خطوط للجسم"
      ]
    },
    en: {
      recommended: [
        "Belts or waist details to add definition",
        "Layering to add dimension to the silhouette",
        "Peplum or wrap cuts that create a sense of curves"
      ],
      avoid: [
        "Perfectly straight cuts top to bottom with no shaping details",
        "Very heavy fabrics that hide any body lines"
      ]
    }
  },
  apple: {
    ar: {
      recommended: [
        "قصّات Empire أو الفساتين اللي تبدأ تحت الصدر مباشرة",
        "أقمشة تسقط بانسيابية حول الوسط بدل الالتصاق به",
        "ياقات V أو تفاصيل عمودية تضيف طول بصري"
      ],
      avoid: [
        "الأحزمة الضيقة جدًا عند أضيق نقطة بالوسط",
        "الملابس اللاصقة تمامًا في منطقة البطن"
      ]
    },
    en: {
      recommended: [
        "Empire-waist cuts or dresses that start just under the bust",
        "Fabrics that flow around the midsection instead of clinging",
        "V-necks or vertical details that add visual length"
      ],
      avoid: [
        "Very tight belts cinched at the narrowest point of the waist",
        "Clothing that clings tightly around the midsection"
      ]
    }
  }
};

export function getRecommendation(shape, lang) {
  const entry = recommendations[shape];
  if (!entry) return { recommended: [], avoid: [] };
  return entry[lang] || entry.ar;
}
