import { fetchLLMResponse } from "./api.js";

export const generateTips = async (profile) => {
  const jsonResponse = await fetchLLMResponse("tips", {
    profile,
  });

  if (
    !jsonResponse.tips ||
    !Array.isArray(jsonResponse.tips) ||
    jsonResponse.tips.length !== 5
  ) {
    throw new Error("AI returned incorrect tip count.");
  }

  return jsonResponse.tips;
};

export const getTipDetail = async (tipContext) => {
  const jsonResponse = await fetchLLMResponse("detail", {
    tipContext,
  });

  if (
    !jsonResponse.explanation ||
    !Array.isArray(jsonResponse.steps) ||
    jsonResponse.steps.length < 4
  ) {
    throw new Error("AI returned incomplete detail information.");
  }

  return jsonResponse;
};
