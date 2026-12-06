import axios from "axios";

export const fetchLLMResponse = async (action, payload) => {
  try {
    const response = await axios.post("/api/recommend", {
      action,
      ...payload,
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      const { status, data } = error.response;

      throw new Error(
        data?.error || `Recommendation request failed: ${status}`
      );
    }

    if (error.code === "ECONNABORTED") {
      throw new Error("AI request timed out. Please try again.");
    }

    throw new Error(
      "Unable to connect to the AI service. Please try again."
    );
  }
};

