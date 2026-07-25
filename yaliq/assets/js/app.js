import { applyLanguage, getStoredLang, t } from "./i18n.js";
import { getRecommendation } from "./recommendations.js";

function detectInitialLang() {
  const stored = getStoredLang();
  if (stored === "ar" || stored === "en") return stored;
  return "ar"; // العربية هي اللغة الافتراضية للموقع
}

const state = {
  lang: detectInitialLang(),
  stream: null,
  lastResult: null
};

const els = {
  langToggle: document.getElementById("lang-toggle"),
  tabCamera: document.getElementById("tab-camera"),
  tabUpload: document.getElementById("tab-upload"),
  cameraPane: document.getElementById("camera-pane"),
  uploadPane: document.getElementById("upload-pane"),
  video: document.getElementById("camera-video"),
  canvas: document.getElementById("capture-canvas"),
  startCamera: document.getElementById("start-camera"),
  capturePhoto: document.getElementById("capture-photo"),
  retakePhoto: document.getElementById("retake-photo"),
  fileInput: document.getElementById("file-input"),
  uploadedPreview: document.getElementById("uploaded-preview"),
  status: document.getElementById("analyzer-status"),
  error: document.getElementById("analyzer-error"),
  result: document.getElementById("analyzer-result"),
  shapeName: document.getElementById("result-shape-name"),
  barShoulder: document.getElementById("bar-shoulder"),
  barWaist: document.getElementById("bar-waist"),
  barHip: document.getElementById("bar-hip"),
  recommendedList: document.getElementById("result-recommended"),
  avoidList: document.getElementById("result-avoid"),
  tryAgain: document.getElementById("try-again"),
  footerYear: document.getElementById("footer-year")
};

function initLanguage() {
  applyLanguage(state.lang);
  if (state.lastResult) renderResult(state.lastResult);
}

els.langToggle.addEventListener("click", () => {
  state.lang = state.lang === "ar" ? "en" : "ar";
  initLanguage();
});

function switchTab(target) {
  const isCamera = target === "camera";
  els.tabCamera.classList.toggle("is-active", isCamera);
  els.tabUpload.classList.toggle("is-active", !isCamera);
  els.cameraPane.classList.toggle("is-active", isCamera);
  els.uploadPane.classList.toggle("is-active", !isCamera);
  if (!isCamera) stopCamera();
}
els.tabCamera.addEventListener("click", () => switchTab("camera"));
els.tabUpload.addEventListener("click", () => switchTab("upload"));

function stopCamera() {
  if (state.stream) {
    state.stream.getTracks().forEach((track) => track.stop());
    state.stream = null;
  }
}

els.startCamera.addEventListener("click", async () => {
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" }
    });
    els.video.srcObject = state.stream;
    els.startCamera.classList.add("hidden");
    els.capturePhoto.classList.remove("hidden");
  } catch (err) {
    showError(t(state.lang, "analyzer.error.generic"));
  }
});

els.capturePhoto.addEventListener("click", () => {
  const { videoWidth, videoHeight } = els.video;
  els.canvas.width = videoWidth;
  els.canvas.height = videoHeight;
  const ctx = els.canvas.getContext("2d");
  ctx.drawImage(els.video, 0, 0, videoWidth, videoHeight);

  els.video.classList.add("hidden");
  els.canvas.classList.remove("hidden");
  els.capturePhoto.classList.add("hidden");
  els.retakePhoto.classList.remove("hidden");
  stopCamera();

  runAnalysis(els.canvas);
});

els.retakePhoto.addEventListener("click", async () => {
  els.canvas.classList.add("hidden");
  els.video.classList.remove("hidden");
  els.retakePhoto.classList.add("hidden");
  els.startCamera.classList.remove("hidden");
  hideResultAndError();
  els.capturePhoto.classList.add("hidden");
});

els.fileInput.addEventListener("change", () => {
  const file = els.fileInput.files && els.fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    els.uploadedPreview.src = reader.result;
    els.uploadedPreview.classList.remove("hidden");
    els.uploadedPreview.onload = () => runAnalysis(els.uploadedPreview);
  };
  reader.readAsDataURL(file);
});

function showStatus(show) {
  els.status.hidden = !show;
}

function showError(message) {
  els.error.textContent = message;
  els.error.hidden = false;
}

function hideResultAndError() {
  els.error.hidden = true;
  els.result.hidden = true;
}

async function runAnalysis(source) {
  hideResultAndError();
  showStatus(true);
  try {
    const { analyzeBodyShape } = await import("./pose-analysis.js");
    const analysis = await analyzeBodyShape(source);
    state.lastResult = analysis;
    renderResult(analysis);
  } catch (err) {
    const key =
      err && err.message === "NO_PERSON_DETECTED"
        ? "analyzer.error.noPerson"
        : "analyzer.error.generic";
    showError(t(state.lang, key));
  } finally {
    showStatus(false);
  }
}

function renderResult(analysis) {
  const { shape, ratios } = analysis;
  const max = Math.max(ratios.shoulder, ratios.waist, ratios.hip) || 1;

  els.shapeName.textContent = t(state.lang, `shape.${shape}.name`);
  els.barShoulder.style.width = `${(ratios.shoulder / max) * 100}%`;
  els.barWaist.style.width = `${(ratios.waist / max) * 100}%`;
  els.barHip.style.width = `${(ratios.hip / max) * 100}%`;

  const rec = getRecommendation(shape, state.lang);
  els.recommendedList.innerHTML = "";
  rec.recommended.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    els.recommendedList.appendChild(li);
  });

  els.avoidList.innerHTML = "";
  rec.avoid.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    els.avoidList.appendChild(li);
  });

  els.result.hidden = false;
  els.result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

els.tryAgain.addEventListener("click", () => {
  hideResultAndError();
  state.lastResult = null;
  els.uploadedPreview.classList.add("hidden");
  els.fileInput.value = "";
  els.canvas.classList.add("hidden");
  els.video.classList.remove("hidden");
  els.retakePhoto.classList.add("hidden");
  els.startCamera.classList.remove("hidden");
  els.capturePhoto.classList.add("hidden");
});

els.footerYear.textContent = new Date().getFullYear();

initLanguage();
