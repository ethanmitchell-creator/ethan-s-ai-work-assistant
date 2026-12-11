# Ethan's AI Work Assistant

Build a modern, responsive SaaS web application called **AI Workplace Productivity Assistant**.

**Purpose:** Help professionals improve workplace productivity using AI-powered tools.

**Design:**
- Clean, modern professional dashboard.
- Light green, white and orange colour palette.
- Sidebar navigation with icons.
- Responsive desktop, tablet and mobile layouts.
- Modern cards, rounded corners, subtle shadows and clear typography.

**Main Features:**

1. **Dashboard:** Welcome screen, productivity overview, quick-access tools and recent activity.

2. **Meeting Notes Summarizer:** Accept lengthy meeting notes and generate intelligent summaries, key decisions, action items, assigned responsibilities and deadlines.

3. **AI Research Assistant:** Accept topics, text or website URLs. Generate detailed research summaries, key insights, recommendations and important findings.

4. **AI Chatbot:** Interactive workplace assistant that answers questions, helps with writing, brainstorming, planning and workplace problem-solving.

**Functionality:**
- AI-generated, context-aware responses, not generic placeholder text.
- Use structured AI prompts for each tool.
- Editable AI-generated results.
- Copy and download generated outputs.
- Loading indicators and clear error messages.
- Example prompts to guide users.
- Save recent results locally using browser localStorage.

**Technical Requirements:**
- Frontend only. No backend, database, authentication or server.
- Use React, TypeScript and Tailwind CSS.
- Use local browser storage for basic persistence.
- Keep the application lightweight and easy to maintain.
- Do not require paid integrations.

**AI Integration:** Create a reusable AI service layer that can connect to an external AI API through a user-provided API key. Do not hardcode API keys. If no API is configured, clearly explain that live AI generation requires an API connection. Do not pretend simulated responses are real AI-generated content.

**Responsible AI:** Include a disclaimer explaining that AI outputs may contain inaccuracies and should be reviewed before professional use.

Make all navigation, buttons, input fields and editing features functional. Prioritise a polished, usable MVP over unnecessary features.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3d06aaa9-1ec9-402d-ad1c-21a2846c17b9).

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
