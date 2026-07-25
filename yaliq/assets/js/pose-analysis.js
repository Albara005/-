// تحليل قوام الجسم بالكامل داخل المتصفح باستخدام MediaPipe Pose Landmarker
// لا يتم رفع أي صورة أو بيانات لأي سيرفر خارجي.

const VISION_TASKS_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task";

// فهارس نقاط الجسم في نموذج BlazePose (33 نقطة)
const LANDMARK = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24
};

let landmarkerPromise = null;

async function getLandmarker() {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const { PoseLandmarker, FilesetResolver } = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14"
      );
      const fileset = await FilesetResolver.forVisionTasks(VISION_TASKS_URL);
      return PoseLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: "GPU"
        },
        runningMode: "IMAGE",
        numPoses: 1,
        outputSegmentationMasks: true
      });
    })();
  }
  return landmarkerPromise;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function midpoint(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// يقيس عرض الجسم (بالنسبة لعرض الصورة) عند ارتفاع معيّن باستخدام قناع الفصل
function measureWidthAtRow(maskData, maskWidth, maskHeight, normalizedY, threshold = 0.5) {
  const row = Math.min(maskHeight - 1, Math.max(0, Math.round(normalizedY * maskHeight)));
  let minX = -1;
  let maxX = -1;
  for (let x = 0; x < maskWidth; x++) {
    const value = maskData[row * maskWidth + x];
    if (value > threshold) {
      if (minX === -1) minX = x;
      maxX = x;
    }
  }
  if (minX === -1) return null;
  return (maxX - minX) / maskWidth;
}

function classifyShape(shoulder, waist, hip) {
  const avgShoulderHip = (shoulder + hip) / 2;
  const shoulderHipDiff = Math.abs(shoulder - hip) / avgShoulderHip;
  const waistNarrowing = 1 - waist / avgShoulderHip;

  // الخصر بنفس عرض الكتف والورك تقريبًا أو أوسع منهما
  if (waistNarrowing < 0.05) {
    return "apple";
  }
  if (shoulderHipDiff < 0.08) {
    return waistNarrowing >= 0.2 ? "hourglass" : "rectangle";
  }
  if (shoulder > hip) {
    return "invertedTriangle";
  }
  return "pear";
}

/**
 * يحلل صورة (HTMLImageElement أو HTMLCanvasElement) ويرجع نمط القوام والنسب المقدّرة.
 * @returns {Promise<{shape: string, ratios: {shoulder: number, waist: number, hip: number}}>}
 */
export async function analyzeBodyShape(imageSource) {
  const landmarker = await getLandmarker();
  const result = landmarker.detect(imageSource);

  if (!result.landmarks || result.landmarks.length === 0) {
    throw new Error("NO_PERSON_DETECTED");
  }

  const points = result.landmarks[0];
  const leftShoulder = points[LANDMARK.LEFT_SHOULDER];
  const rightShoulder = points[LANDMARK.RIGHT_SHOULDER];
  const leftHip = points[LANDMARK.LEFT_HIP];
  const rightHip = points[LANDMARK.RIGHT_HIP];

  const shoulderWidth = distance(leftShoulder, rightShoulder);
  const hipWidth = distance(leftHip, rightHip);

  const shoulderMid = midpoint(leftShoulder, rightShoulder);
  const hipMid = midpoint(leftHip, rightHip);
  const waistY = shoulderMid.y + (hipMid.y - shoulderMid.y) * 0.58;

  let waistWidth = null;
  const mask = result.segmentationMasks && result.segmentationMasks[0];
  if (mask) {
    const maskData = mask.getAsFloat32Array();
    waistWidth = measureWidthAtRow(maskData, mask.width, mask.height, waistY);
    mask.close();
  }
  result.close && result.close();

  // احتياطي في حال تعذّر قراءة القناع: نقدّر الخصر بمتوسط الكتف والورك مع تضييق بسيط
  if (waistWidth === null || waistWidth <= 0) {
    waistWidth = ((shoulderWidth + hipWidth) / 2) * 0.85;
  }

  const shape = classifyShape(shoulderWidth, waistWidth, hipWidth);

  return {
    shape,
    ratios: {
      shoulder: shoulderWidth,
      waist: waistWidth,
      hip: hipWidth
    }
  };
}
