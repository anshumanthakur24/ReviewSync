import axios from "axios";


const reviewAnalysis = async (reviews) => {
    const API_KEY = process.env.AI_API_KEy; // 🔐 Replace this
    const model = process.env.AI_MODEL ;
  
    const prompt = `
  Be concise, skip repetition, and use bullet points where helpful. Ignore non english reviews.
  Summarize the following product reviews into three clear sections:
  1. What users liked  
  2. What users disliked  
  3. Overall opinion (sentiment)  
  
  The reviews are written in the style of product feedback. Reviews:
  ${reviews.map((r, i) => `${i + 1}. ${r}`).join("\n")}
  `;
  
    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model,
          messages: [{ role: "user", content: prompt }],
        },
        {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );
  
      const content =
        response.data?.choices?.[0]?.message?.content ?? "No summary available.";
      return content;
    } catch (error) {
      console.error("DeepSeek API error:", error.message);
      if (error.response) {
        console.error("Details:", error.response.data);
      }
      return "Sorry, DeepSeek couldn't generate a summary right now.";
    }
  };


export { reviewAnalysis };
