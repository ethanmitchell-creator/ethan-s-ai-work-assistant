# AI Workplace Productivity & Meeting Assistant

A modern, responsive web application designed to help professionals
organise workplace tasks with AI-assisted tools. The application brings
meeting summaries, research assistance, and an interactive workplace
chatbot together in one simple dashboard.

> **Project status:** Frontend MVP. Live AI responses require an AI
> provider API connection. Without that connection, the interface can be
> explored, but the application should not present sample or simulated
> content as real AI-generated output.

## Project Overview

The **AI Workplace Productivity Assistant** is designed to reduce time
spent on routine workplace activities. Users can enter meeting notes,
research topics or article text, and workplace questions through a clean
dashboard.

The project focuses on a straightforward user experience, reusable
interface components, editable results, and a responsive layout suitable
for desktop, tablet, and mobile screens.

## Features Implemented

### Dashboard

-   Modern SaaS-style dashboard.
-   Sidebar navigation between the main productivity tools.
-   Responsive layout for different screen sizes.
-   Quick access to the application's main features.

### Meeting Notes Summarizer

-   Input area for lengthy meeting notes.
-   Structured summary output.
-   Sections for key decisions, action items, responsibilities, and
    deadlines.
-   Editable generated results.

### AI Research Assistant

-   Input for a research topic, pasted text, or an article URL.
-   Structured research summaries.
-   Key insights, findings, and recommendations.
-   Editable results.

### AI Workplace Chatbot

-   Chat-style interface for workplace questions and prompts.
-   Assistance with writing, brainstorming, planning, and
    problem-solving.
-   Context-aware responses when connected to a supported AI service.

### General Usability

-   Copy and download options for results, where implemented.
-   Loading and error states for AI requests.
-   Example prompts to help users get started.
-   Local browser storage for recent activity, where implemented.
-   Responsible AI disclaimer reminding users to review AI outputs.

> **Implementation note:** Update this section to match the features
> that are working in your current build. A frontend screen or sample
> response does not by itself mean that live AI generation is
> implemented.

## Technologies and Tools Used

  -----------------------------------------------------------------------
  Technology / Tool                   Purpose
  ----------------------------------- -----------------------------------
 - React                         -      Building the user interface

 - TypeScript                    -      Type-safe application development

 - Tailwind CSS                  -      Styling and responsive layouts

 - Lovable                        -     AI-assisted application development

 - Browser localStorage           -     Optional local persistence in the
                                      browser

 - Git and GitHub                  -    Version control and project hosting

  AI provider API                 -    Optional connection for live
                                      AI-generated responses
  -----------------------------------------------------------------------

*Keep only the technologies and tools actually used in your final
implementation.*

## Setup Instructions

### Prerequisites

Install the following before starting:

-   [Node.js](https://nodejs.org/) (use a version compatible with the
    project dependencies).
-   npm (included with Node.js), or another package manager supported by
    the project.
-   [Git](https://git-scm.com/) (optional, for cloning and version
    control).

### 1. Clone the repository

Replace `YOUR-USERNAME` and `YOUR-REPOSITORY` with your GitHub username
and repository name.

``` bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

### 2. Open the project folder

``` bash
cd YOUR-REPOSITORY
```

### 3. Install dependencies

If the project contains a `package-lock.json`, run:

``` bash
npm install
```

### 4. Start the development server

``` bash
npm run dev
```
## Author: 
https://github.com/ethanmitchell-creator

### Link/URL address:
https://workday-insight-companion.lovable.app/


Open the local address shown in your terminal (commonly
`http://localhost:5173`) in your browser.

> If the project uses a different framework or start command, follow the
> scripts defined in its `package.json`.

## AI Configuration

Live AI functionality requires a connection to an AI provider.

1.  Choose an AI provider that offers an API suitable for your project.
2.  Obtain an API key from the provider.
3.  Configure the integration according to the provider's documentation
    and your application's architecture.
4.  Test each AI tool with sample meeting notes, research content, and
    workplace questions.

**Security:** Do not commit API keys, passwords, or other secrets to
GitHub. Do not expose a private API key in frontend code. A secure
server-side component or provider-supported secure integration is
normally required to protect private keys. If the project must remain
strictly frontend-only, use only an integration method that explicitly
supports safe browser-side access and understand its limitations.

## Responsible AI Disclaimer

AI-generated content may be inaccurate, incomplete, outdated, or
misleading. Users should verify important facts, dates, decisions,
recommendations, and action items before relying on or sharing generated
outputs. Do not submit confidential company, employee, customer, or
personal information unless you are authorised to do so and the AI
provider's data policies have been reviewed.

## Project Structure

The exact structure depends on the generated application. A typical
React and TypeScript project may look like this:

``` text
project-folder/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

*This is an example structure. Adjust it to match the actual files in
your repository.*

## Future Improvements

-   Connect a secure, live AI provider integration.
-   Add document upload and export options.
-   Improve conversation history and saved research.
-   Add custom summary formats and reusable prompt templates.
-   Add user authentication and cloud storage if a backend is
    introduced.
-   Add automated tests and accessibility improvements.

## Contributing

Suggestions and improvements are welcome. To contribute:

1.  Fork the repository.
2.  Create a branch for your changes.
3.  Make and test your updates.
4.  Submit a pull request describing your changes.

## License

No license has been specified yet. Add a `LICENSE` file before
presenting the project as open source. Until then, all rights are
reserved by the repository owner by default.

------------------------------------------------------------------------

**Built as a portfolio project** to explore modern frontend development
and practical AI-assisted workplace productivity.
