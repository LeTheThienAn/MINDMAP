# Christmas Eroc Mind Map

Hãy build 1 cái mindmap mang phong cách noel, giáng sinh

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://christmas-eroc-mind-map.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/13ca8208-92da-4373-b7f1-2ea2f7eaad18).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Publish on GitHub Pages (public link for everyone)

1. Create a GitHub repository and push this project to the `main` branch.
2. On GitHub open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main` (or run the workflow from the **Actions** tab). The workflow in `.github/workflows/deploy.yml` builds a static site and publishes it.
4. The site is then live at `https://<your-username>.github.io/<repository-name>/` and anyone with the link can open it.

Local check of the static build: `BASE_PATH=/<repository-name>/ npm run build:pages`, then serve `dist/client`.
Note: edits made with the in-app Edit mode are saved per browser; use Export/Import JSON to share a version.

## AI mindmap (paste text → new mindmap)

Click **AI mindmap** in the toolbar, paste any text and press **Generate**. The AI (Google Gemini or Anthropic Claude) returns a structured mindmap that is drawn in the same Christmas style.

- You enter your own API key once; it is saved only in your browser (`localStorage`) and sent only to the provider you picked. Never commit a key to the repo.
- Model names change often. If you get "Model not found", edit the **Model** field in the AI settings.
- The previous map stays in the Undo history (turn on **Edit**, then Ctrl+Z).
- Code: `src/components/ai-generate.ts` (prompt + API calls), `src/components/ai-panel.tsx` (dialog).
