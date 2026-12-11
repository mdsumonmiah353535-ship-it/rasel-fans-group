# Raseljoy BD AI Worker

This Worker keeps the AI model call on the server; no model API key is placed in the app.

## Deploy on Cloudflare (Free plan)
1. Sign in to Cloudflare and open Workers & Pages.
2. Create a Worker named `raseljoy-ai`.
3. Replace its starter code with the contents of `worker.js`.
4. Open the Worker Settings / Bindings section and add an AI binding:
   - Variable name: `AI`
   - Binding type: Workers AI
5. Save and deploy. Keep the Workers Free plan; do not upgrade or add a paid plan.
6. Copy the Worker URL. It will look like `https://raseljoy-ai.<your-subdomain>.workers.dev`.
7. The app calls the `/chat` path. Send that URL to the project maintainer so the endpoint can be added to `AI_API_URL` in `raseljoy-bd/enhancements.js`.

Model: `@cf/zai-org/glm-4.7-flash`. Cloudflare currently lists a free Workers AI allocation of 10,000 Neurons per day; use stops when the free daily allocation is exhausted. It is not unlimited or guaranteed to remain free. Never change to a paid plan without the account owner's permission.

The Worker accepts requests only from the Raseljoy BD GitHub Pages origin, does not store chat messages, limits conversation history and message length, and returns JSON. CORS is not an abuse-prevention mechanism; monitor the daily AI usage in Cloudflare.
