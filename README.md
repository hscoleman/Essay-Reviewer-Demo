# Essay Reviewer

Multi-agent essay reviewer: four specialist agents (structure, evidence,
style, counterargument) read an essay in parallel, then a synthesis agent
produces one prioritized report. The frontend is a static page in `public/`;
`server.js` is a thin Express proxy that holds the Anthropic API key
server-side and forwards requests to `https://api.anthropic.com/v1/messages`.

The frontend never sees your API key -- it only talks to `/api/agent` on
this server.

## Run locally

```bash
npm install
cp .env.example .env   # then put your real key in .env
npm start
```

Visit `http://localhost:3000`.

## Deploy to Render

1. Push this folder to a GitHub repo.
2. In Render, click **New > Web Service** and connect that repo.
3. Settings:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Environment:** Node
4. Under **Environment Variables**, add:
   - `ANTHROPIC_API_KEY` = your real key (never commit this to the repo)
5. Deploy. Render will give you a `https://your-app.onrender.com` URL --
   that's your working reviewer, reachable from any browser, with the key
   safely on the server side only.

## Notes

- Free-tier Render services spin down after inactivity, so the first
  request after idle time may take ~30-60 seconds to wake up. Worth
  knowing if you're demoing live.
- The model used is set in `server.js` (`MODEL` constant) -- change it
  there if you want a different one.
