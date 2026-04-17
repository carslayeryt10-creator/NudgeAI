const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export async function askAI(prompt) {
  try {
    console.log("FINAL PROMPT:", prompt);
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API Error: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("API RESPONSE:", data);

    if (
      data &&
      data.candidates &&
      data.candidates.length > 0 &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts.length > 0
    ) {
      return data.candidates[0].content.parts[0].text;
    } else {
      console.error("Invalid AI response structure:", data);
      return "AI response error. Try again.";
    }
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Try focusing on one small task to regain momentum.";
  }
}
