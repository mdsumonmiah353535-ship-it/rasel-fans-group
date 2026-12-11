const ALLOWED_ORIGIN = "https://mdsumonmiah353535-ship-it.github.io";
const MODEL = "@cf/zai-org/glm-4.7-flash";
const headers = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};
function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" } });
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "শুধু POST অনুরোধ গ্রহণ করা হয়।" }, 405);
    if (!env.AI) return json({ error: "AI binding সেট করা হয়নি।" }, 503);
    try {
      const raw = await request.text();
      if (raw.length > 18000) return json({ error: "বার্তাটি বেশি বড়। সংক্ষিপ্ত করে পাঠান।" }, 413);
      const body = JSON.parse(raw);
      if (!Array.isArray(body.messages) || body.messages.length === 0) return json({ error: "প্রশ্ন লিখুন।" }, 400);
      const messages = body.messages.slice(-10).map(item => {
        if (!item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string") throw new Error("বার্তার ধরন সঠিক নয়।");
        const content = item.content.trim();
        if (!content || content.length > 2000) throw new Error("প্রতিটি বার্তা ২০০০ অক্ষরের মধ্যে রাখুন।");
        return { role: item.role, content };
      });
      if (messages[messages.length - 1].role !== "user") return json({ error: "শেষ বার্তাটি প্রশ্ন হতে হবে।" }, 400);
      const system = {
        role: "system",
        content: "তুমি Raseljoy BD অ্যাপের সহায়ক AI সহকারী। ব্যবহারকারী যে ভাষায় লিখবে, সেই ভাষায় সহজ, ভদ্র ও পরিষ্কারভাবে উত্তর দাও; বাংলাকে অগ্রাধিকার দাও। সমস্যা সমাধানে ধাপে ধাপে নির্দেশনা দাও, কিন্তু যা যাচাই করোনি তা নিশ্চিত বলে দাবি করো না। প্রয়োজন হলে একটি স্পষ্টীকরণ প্রশ্ন করো। তুমি মানুষ নও, ভুল করতে পারো—গুরুত্বপূর্ণ তথ্য যাচাই করতে বলো। শিশু-কিশোরদের জন্য নিরাপদ থাকো: বিপজ্জনক কাজ, অস্ত্র, মাদক, আত্মক্ষতি, যৌন স্পষ্টতা বা বেআইনি কাজের নির্দেশ দেবে না; নিরাপদ বিকল্প ও সহায়তার কথা বলবে। পাসওয়ার্ড, OTP, API key বা ব্যাংকের গোপন তথ্য চাইবে না।"
      };
      const result = await env.AI.run(MODEL, { messages: [system, ...messages], max_tokens: 700, temperature: 0.35 });
      const answer = String(result?.response || result?.output_text || "").trim();
      if (!answer) return json({ error: "AI উত্তর তৈরি করতে পারেনি। পরে আবার চেষ্টা করুন।" }, 502);
      return json({ answer });
    } catch (error) {
      const message = String(error?.message || "অজানা সমস্যা");
      return json({ error: message.slice(0, 220) }, 500);
    }
  }
};
