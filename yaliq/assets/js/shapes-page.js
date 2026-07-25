import { initLangToggle } from "./site.js";
import { getRecommendation } from "./recommendations.js";

const SHAPES = ["hourglass", "pear", "invertedTriangle", "rectangle", "apple"];

function fillList(id, items) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    el.appendChild(li);
  });
}

function renderShapes(lang) {
  SHAPES.forEach((shape) => {
    const rec = getRecommendation(shape, lang);
    fillList(`recommended-${shape}`, rec.recommended);
    fillList(`avoid-${shape}`, rec.avoid);
  });
}

initLangToggle({
  titleKey: "meta.titleShapes",
  onChange: renderShapes
});
