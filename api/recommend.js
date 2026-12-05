
import {
  constructTipsPrompt,
  constructDetailPrompt,
} from "../src/aiService/prompts.js";

import {
  TIPS_SCHEMA,
  DETAIL_SCHEMA,
} from "../src/aiService/schemas.js";

const GEMINI_MODEL = "gemini-3.5-flash-lite";

const MAX_BODY_SIZE = 16 * 1024;
const MAX_RETRIES = 2;
const REQUEST_TIMEOUT = 55000;

function sendError(res, status, message) {
  return res.status(status).json({ error: message });
}

function isNonEmptyString(value, maxLength) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function validateRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Invalid request body.";
  }

  if (body.action === "tips") {
    const { profile } = body;

    if (!profile || typeof profile !== "object") {
      return "Profile is required.";
    }

    if (
      !isNonEmptyString(String(profile.age ?? ""), 3) ||
      !isNonEmptyString(profile.gender, 50) ||
      !isNonEmptyString(profile.goal, 500)
    ) {
      return "Invalid profile information.";
    }

    return null;
  }

  if (body.action === "detail") {
    const { tipContext } = body;

    if (
      !tipContext ||
      !isNonEmptyString(tipContext.title, 200) ||
      !isNonEmptyString(tipContext.summary, 1000)
    ) {
      return "Invalid tip information.";
    }

    return null;
  }

  return "Unsupported recommendation action.";
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function shouldRetry(status) {
  return [500, 502, 503, 504].includes(status);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendError(res, 405, "Method not allowed.");
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured.");
    return sendError(res, 500, "AI service is not configured.");
  }

  const contentLength = Number(req.headers["content-length"] || 0);

  if (contentLength > MAX_BODY_SIZE) {
    return sendError(res, 413, "Request payload is too large.");
  }

  const validationError = validateRequest(req.body);

  if (validationError) {
    return sendError(res, 400, validationError);
  }

  const { action } = req.body;

  const prompt =
    action === "tips"
      ? constructTipsPrompt(req.body.profile)
      : constructDetailPrompt(req.body.tipContext);

  const schema =
    action === "tips" ? TIPS_SCHEMA : DETAIL_SCHEMA;

  const url =
    `https://generativelanguage.googleapis.com/v1beta/models/` +
    `${GEMINI_MODEL}:generateContent`;

  const controller = new AbortController();

  let timeout;
  let response;

  try {
    timeout = setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT
    );

    // Retry temporary Gemini server errors.
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      console.log(
        `[AI Service] Gemini request attempt ${attempt + 1}/${MAX_RETRIES + 1}`
      );

      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json",
            responseSchema: schema,
          },
        }),
        signal: controller.signal,
      });

      if (
        !shouldRetry(response.status) ||
        attempt === MAX_RETRIES
      ) {
        break;
      }

      const waitTime = 1000 * (attempt + 1);

      console.warn(
        `[AI Service] Gemini returned ${response.status}. ` +
        `Retrying in ${waitTime}ms...`
      );

      await delay(waitTime);
    }

    clearTimeout(timeout);

    if (!response.ok) {
      const errorBody = await response.text();

      console.error("Gemini API request failed:", {
        status: response.status,
        body: errorBody.slice(0, 1000),
      });

      if (response.status === 429) {
        return sendError(
          res,
          429,
          "AI service quota exceeded. Please try again later."
        );
      }

      if (response.status === 401 || response.status === 403) {
        return sendError(
          res,
          502,
          "AI service authentication failed."
        );
      }

      if (shouldRetry(response.status)) {
        return sendError(
          res,
          503,
          "AI service is temporarily unavailable. Please try again later."
        );
      }

      return sendError(
        res,
        502,
        "Unable to generate recommendations right now."
      );
    }

    const data = await response.json();

    const modelContent =
      data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!modelContent) {
      return sendError(
        res,
        502,
        "AI returned no content."
      );
    }

    let result;

    try {
      result = JSON.parse(modelContent);
    } catch {
      return sendError(
        res,
        502,
        "AI returned an invalid response format."
      );
    }

    if (action === "tips") {
      if (!Array.isArray(result.tips) || result.tips.length !== 5) {
        return sendError(
          res,
          502,
          "AI returned an incorrect number of tips."
        );
      }

      const validTips = result.tips.every(
        (tip) =>
          tip &&
          isNonEmptyString(tip.id, 100) &&
          isNonEmptyString(tip.title, 200) &&
          isNonEmptyString(tip.icon, 100) &&
          isNonEmptyString(tip.summary, 1000)
      );

      if (!validTips) {
        return sendError(
          res,
          502,
          "AI returned incomplete tip information."
        );
      }
    }

    if (action === "detail") {
      if (
        !isNonEmptyString(result.explanation, 10000) ||
        !Array.isArray(result.steps) ||
        result.steps.length < 4 ||
        !result.steps.every((step) => isNonEmptyString(step, 1000))
      ) {
        return sendError(
          res,
          502,
          "AI returned incomplete detail information."
        );
      }
    }

    return res.status(200).json(result);

  } catch (error) {
    console.error("Recommendation endpoint error:", error);

    if (error.name === "AbortError") {
      return sendError(
        res,
        504,
        "AI request timed out. Please try again."
      );
    }

    return sendError(
      res,
      500,
      "An unexpected error occurred while generating recommendations."
    );

  } finally {
    clearTimeout(timeout);
  }
}
