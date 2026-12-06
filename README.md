# 🧘 AI-Powered Wellness Recommendation Board

A personalized health and wellness web application built with **React (Vite)**, **Tailwind CSS**, and the **Google Gemini API**.

It guides users through a structured 4-screen flow to capture their profile, generate AI-powered wellness tips, view detailed step-by-step guidance, and save favorite tips with persistence.

The application uses a **React frontend with a Vercel serverless backend** to securely communicate with the Gemini API. API credentials are stored on the server and are never exposed to the browser.

---

## Table of Contents

- [Project Setup and Demo](#-project-setup-and-demo)
- [Problem Understanding](#-problem-understanding)
- [AI Prompts and Iterations](#-ai-prompts-and-iterations)
- [Architecture and Code Structure](#️-architecture-and-code-structure)
- [Screenshots](#-screenshots)
- [Known Issues and Improvements](#️-known-issues-and-improvements)
- [Bonus Work](#-bonus-work)

---

## Project Setup and Demo

### Technology Stack

| Technology | Purpose | Why it was Chosen |
| :--- | :--- | :--- |
| **React** | Frontend UI Library | For building declarative, component-based user interfaces and efficient state management in a Single Page Application. |
| **Vite** | Build Tool & Dev Server | For its fast development server, optimized builds, and support for modern web development. |
| **Tailwind CSS** | CSS Framework | For its utility-first approach, enabling rapid UI development with customizable and consistent styling. |
| **Axios** | HTTP Client | For making asynchronous HTTP requests between the frontend and backend API. |
| **React Context API + useReducer** | State Management | For handling global application state with predictable updates across components. |
| **Vercel Serverless Functions** | Backend | For providing a server-side API endpoint without maintaining a separate backend server. |
| **Google Gemini API** | AI Integration | For generating personalized wellness recommendations and detailed action plans. |

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Google Gemini API key
- Vercel CLI

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Ankur7470/AI-Powered-Wellness-Board.git

cd AI-Powered-Wellness-Board

# 2. Install dependencies
npm install

# OR
yarn install
```

### API Configuration

This project uses the Google Gemini API to generate personalized wellness recommendations.

For security, all Gemini API requests are handled through a **Vercel serverless backend**. The API key is stored as a server-side environment variable and is never exposed to the frontend.

#### 1. Get a Gemini API Key

Create a Gemini API key through [Google AI Studio](https://aistudio.google.com/api-keys).

#### 2. Configure Environment Variables

Create a `.env.local` file in the root directory of the project (the same directory as `package.json`).

Add the following environment variable:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

**Important:**

- Do not use the `VITE_` prefix for the Gemini API key.
- Never expose the API key in frontend code.
- Do not commit `.env.local` to version control.
- The `.env.local` file is included in `.gitignore`.
- A `.env.example` file is provided as a template without actual credentials.

#### 3. Run the Application Locally

Since the application uses Vercel serverless functions, use the Vercel CLI to run both the frontend and backend locally.

```bash
npx vercel dev
```

The application will typically be available at:

```text
http://localhost:3000
```

Vercel Dev serves the React application and the backend endpoint locally.

### Deployment

The application is deployed on [Vercel](https://vercel.com/).

The deployment uses the following configuration:

- **Frontend:** React + Vite
- **Backend:** Vercel Serverless Functions
- **AI Provider:** Google Gemini API
- **Source Control:** GitHub

#### Environment Variables on Vercel

Configure the following environment variable in your Vercel project:

| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Google Gemini API key used by the backend |

Navigate to:

**Vercel Dashboard → Project Settings → Environment Variables**

Add `GEMINI_API_KEY` and configure it for the required environments, including Preview and Production.

Environment variable changes require a new deployment to take effect.

#### Deployment Workflow

The project is connected to GitHub for continuous deployment.

- Pushes to feature branches trigger Preview deployments.
- Changes merged into the production branch (`main`) trigger Production deployments.
- Vercel automatically builds and deploys the application from the connected GitHub repository.

An Ignored Build Step is also configured to skip builds when only `README.md` changes.

---

## Problem Understanding

Most people find it difficult to discover wellness advice that feels **personal and relevant** to their own lifestyle.

Generic tips can be overwhelming and often don't match what a person really needs. Because of this, many struggle with **staying consistent, tracking progress, or following a routine**.

The **AI-Powered Wellness Board** solves this by creating a more **personalized experience**:

- It starts by capturing the **user's profile** (age, gender, and wellness goal).
- Based on that profile, it generates **5 clear and concise wellness tips** using AI.
- Each tip can be expanded into a **detailed explanation** with easy, step-by-step actions.
- Users can **save their favorite tips**, which are remembered even after closing the app, thanks to browser local storage.

This way, the board makes wellness guidance **simple, personal, and engaging**.

### Key Features

- **AI-Powered Personalized Tips** → Get custom recommendations that fit your profile.
- **Interactive Wellness Board** → A clean, scrollable board to view and explore tips.
- **Detailed Action Plans** → Each tip comes with a long explanation and step-by-step guide.
- **Saved Tips & Persistence** → Save your favorite tips and access them anytime.
- **Profile & Preference Management** → Adjust your personal details to get better recommendations.
- **Robust State Management** → Powered by React Context + Reducer for smooth application flow.
- **Error & Loading States** → Clear feedback and retry options during AI requests.
- **Navigation Bar** → Easy navigation across Profile, Recommendations, and Saved Tips.
- **Secure AI Integration** → Gemini API requests are handled by a serverless backend, keeping API credentials out of the frontend.

---

## AI Prompts and Iterations

The AI integration in this project is designed to ensure **reliable, structured, and personalized outputs**.

To achieve this, two key strategies are used:

### 🔹 Strategy

- **Structured Prompting** → Every AI request is guided with strict JSON schema instructions. This helps maintain consistent output structures that can be parsed and displayed by the frontend.
- **Prompt Chaining** → The AI is called twice:
  1. **First Prompt** → Generates exactly 5 concise wellness tips.
  2. **Second Prompt** → Expands one selected tip into a detailed explanation and actionable steps.

### 🔹 Schemas

We enforce schemas to maintain consistency:

#### TIPS_SCHEMA

Ensures exactly **5 tips**, each containing: `{ id, title, icon, summary }`

```js
const TIPS_SCHEMA = {
  type: "object",
  properties: {
    tips: {
      type: "array",
      description: "An array containing exactly 5 personalized wellness tips.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          icon: { type: "string" },
          summary: { type: "string" }
        },
        required: ["id", "title", "icon", "summary"],
      },
      minItems: 5,
      maxItems: 5,
    },
  },
  required: ["tips"],
};
```

#### DETAIL_SCHEMA

Ensures a **long-form explanation** (minimum 300 words) plus at least **4 clear steps** for action.

```js
const DETAIL_SCHEMA = {
  type: "object",
  properties: {
    explanation: { type: "string" },
    steps: {
      type: "array",
      items: { type: "string" },
      minItems: 4,
    },
  },
  required: ["explanation", "steps"],
};
```

### 🔹 Example Prompts

Below are simplified examples of how prompts are constructed.

#### Tips Prompt (`constructTipsPrompt`)

```js
"You are an expert wellness coach specializing in personalized, concise health recommendations.

### INSTRUCTIONS ###
1. Analyze the user's profile and primary wellness goal provided below.
2. Generate exactly 5 unique, highly relevant wellness tips.
3. Do NOT include any introductory or concluding text. Your entire output MUST be a single JSON object.
4. The JSON output must STRICTLY conform to the provided JSON Schema.

### USER PROFILE ###
Age: ${profile.age}
Gender: ${profile.gender}
Goal: ${profile.goal}

### JSON SCHEMA ###
${JSON.stringify(TIPS_SCHEMA)}"
```

#### Detail Prompt (`constructDetailPrompt`)

```js
"You are an expert wellness coach. The user has selected one of your previously generated tips.

### INSTRUCTIONS ###
1. Based ONLY on the selected Tip Context below, generate a comprehensive explanation and step-by-step advice.
2. The 'explanation' must be a minimum of 300 words.
3. The 'steps' array must contain at least 4 clear, sequential instructions.
4. Do NOT include any introductory or concluding text. Your entire output MUST be a single JSON object.
5. The JSON output must STRICTLY conform to the provided JSON Schema.

### TIP CONTEXT ###
Tip Title: ${tipContext.title}
Tip Summary: ${tipContext.summary}

### JSON SCHEMA ###
${JSON.stringify(DETAIL_SCHEMA)}"
```

This approach helps make the AI's output predictable, structured, and easy to consume in the React frontend.

---

## Architecture and Code Structure

This project follows a **modular, layered client-server architecture** to ensure clarity, maintainability, and scalability.

The application is divided into a React frontend, a Vercel serverless backend, reusable components, a global state manager, and an AI service layer.

### 🔹 High-Level Application Flow

1. **Profile Setup (Screen 1)** → User enters age, gender, and wellness goal.
2. **Tip Board (Screen 2)** → The frontend requests 5 personalized tips from the backend.
3. **Detail View (Screen 3)** → Selecting a tip triggers another backend request to generate a detailed explanation and action steps.
4. **Saved Tips (Screen 4)** → Users can save favorite tips, which are persisted in browser local storage.

### 🔹 System Architecture

The application uses a three-part architecture:

#### 1. Frontend (React + Vite)

The frontend is responsible for the user interface and user interactions.

- Captures the user's wellness profile.
- Displays generated recommendations.
- Handles navigation between application screens.
- Manages application state using React Context and Reducer.
- Sends AI-related requests to the backend through the AI service layer.
- Does not directly communicate with the Gemini API.

#### 2. Backend (Vercel Serverless Functions)

The backend acts as an intermediary between the React frontend and Google Gemini.

- `api/recommend.js` → Handles AI requests received from the frontend.
- Reads the Gemini API key from the server-side `GEMINI_API_KEY` environment variable.
- Sends requests to the Google Gemini API.
- Handles API responses and errors.
- Returns the generated results to the frontend.

The backend runs as a Vercel serverless function, so there is no need to maintain a separate backend server.

#### 3. Google Gemini API

Google Gemini provides the AI capabilities used by the application.

- Generates 5 personalized wellness tips based on the user's profile.
- Generates detailed explanations and actionable steps for selected tips.
- Returns structured responses that the application can process and display.

### 🔹 Request Flow

When a user requests wellness recommendations, the following sequence takes place:

```text
User
 |
 v
React Frontend
 |
 | POST /api/recommend
 v
Vercel Serverless Function
(api/recommend.js)
 |
 | Reads GEMINI_API_KEY
 |
 | Sends request to Gemini API
 v
Google Gemini API
 |
 | Returns generated response
 v
Vercel Serverless Function
 |
 | Sends response to frontend
 v
React Frontend
 |
 v
Display Wellness Recommendations
```

**Security improvement:** Earlier, the frontend communicated directly with Gemini, which could expose the API key in the browser. The updated architecture moves Gemini API communication to the backend. The API key is now stored as a server-side environment variable and is not included in the frontend bundle.

### 🔹 Layers of the Application

#### 1. Screens (`src/screens/`)

These are the main pages of the application, each representing one step in the flow:

- `ProfileScreen.jsx` → Captures user inputs (age, gender, and wellness goal).
- `TipBoardScreen.jsx` → Displays AI-generated wellness tips.
- `DetailScreen.jsx` → Shows expanded tip details with explanation and steps.
- `SavedTipsScreen.jsx` → Lists user's saved favorite tips with a remove option.

#### 2. Components (`src/components/`)

Reusable UI building blocks:

- `Button.jsx` → Custom styled button component.
- `TipCard.jsx` → Displays individual tips with title, emoji, and summary.
- `LoadingIndicator.jsx` → Shown while waiting for AI responses.
- `ErrorMessage.jsx` → Displays error messages when API calls fail.
- `Navbar.jsx` → Provides persistent navigation across screens.

#### 3. State Management (`src/contexts/`)

- `WellnessContext.jsx` → Provides the global state management through React Context and Reducer.
- `WellnessContexts.js` → Defines and exports the state and dispatch contexts.
- `actions.js` → Defines application action types (e.g., `SET_PROFILE`, `FETCH_TIPS_SUCCESS`, `SAVE_TIP`).

The application state manages the user's profile, generated tips, selected tip details, saved tips, and asynchronous states such as loading and errors.

This ensures centralized state control and predictable updates across components.

#### 4. AI Service Layer (`src/aiService/`)

Responsible for organizing AI-related operations and communication with the backend:

- `api.js` → Sends HTTP requests to the backend endpoint (`/api/recommend`) and handles API errors.
- `prompts.js` → Builds dynamic prompt strings for the different AI operations.
- `schemas.js` → Defines structured JSON response schemas (`TIPS_SCHEMA`, `DETAIL_SCHEMA`).
- `index.js` → Exposes service functions such as `generateTips()` and `getTipDetail()`.

This layer separates AI-related application logic from React components and keeps the frontend independent of the underlying Gemini API implementation.

#### 5. Backend API (`api/`)

- `recommend.js` → Vercel serverless function responsible for processing frontend requests and communicating with Google Gemini.

The backend securely accesses the Gemini API key through environment variables rather than exposing it to the browser.

#### 6. Custom Hooks (`src/hooks/`)

- `useLocalStorage.js` → Synchronizes saved tips with browser local storage for persistence across sessions.
- `WellnessContextHooks.js` → Provides custom hooks for accessing the wellness state and dispatch contexts.

#### 7. App Core

- `App.jsx` → Hosts the application navigation logic and renders screens based on the current state.
- `main.jsx` → Entry point that initializes React, the Context Provider, and mounts the application.

### 🔹 Project Structure Overview

```text
AI-Powered-Wellness-Board/
├── api/
│   └── recommend.js              # Vercel serverless backend endpoint
│
├── public/
│   ├── screenshots/
│   │   ├── profile.png
│   │   ├── tipBoard.png
│   │   ├── detail.png
│   │   ├── detail1.png
│   │   └── savedTip.png
│   └── vite.svg
│
├── src/
│   ├── aiService/
│   │   ├── api.js                # Calls the backend API
│   │   ├── index.js              # AI service functions
│   │   ├── prompts.js            # Gemini prompts
│   │   └── schemas.js            # Structured response schemas
│   │
│   ├── assets/
│   │   └── react.svg
│   │
│   ├── components/
│   │   ├── Button.jsx
│   │   ├── ErrorMessage.jsx
│   │   ├── LoadingIndicator.jsx
│   │   ├── Navbar.jsx
│   │   └── TipCard.jsx
│   │
│   ├── contexts/
│   │   ├── WellnessContext.jsx
│   │   ├── WellnessContexts.js
│   │   └── actions.js
│   │
│   ├── hooks/
│   │   ├── useLocalStorage.js
│   │   └── WellnessContextHooks.js
│   │
│   ├── screens/
│   │   ├── DetailScreen.jsx
│   │   ├── ProfileScreen.jsx
│   │   ├── SavedTipsScreen.jsx
│   │   └── TipBoardScreen.jsx
│   │
│   ├── App.css
│   ├── App.jsx
│   └── main.jsx
│
├── .env.example                  # Environment variable template
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── vite.config.js
```

### 🔹 Key Design Principles

- **Separation of Concerns** → UI, state management, AI service logic, and backend responsibilities are clearly separated.
- **Secure API Integration** → Sensitive API credentials remain on the server rather than being exposed in the frontend.
- **Scalability** → New screens and AI features can be added without tightly coupling the application layers.
- **Persistence** → Saved tips are stored locally to enhance the user experience.
- **Error Handling** → Loading and error states provide feedback during AI requests and failures.
- **Serverless Backend** → Vercel Functions provide backend API functionality without requiring a separately maintained server.

This architecture makes the application clean, maintainable, and easier to extend.

---

## Screenshots

Below are some sample screenshots showcasing the flow of the application.

### 1. Profile Screen

Captures user details such as **Age, Gender, and Wellness Goal**.

![Profile Screen](./public/screenshots/profile.png)

---

### 2. Tip Board Screen

Displays **5 AI-generated personalized wellness tips** in an interactive card layout.

Includes options to **regenerate tips** and navigate to details.

![Tip Board Screen](./public/screenshots/tipBoard.png)

---

### 3. Detail Screen

Provides a **long explanation (300+ words)** and a **step-by-step action plan** for the selected tip.

Users can save tips to favorites from here.

![Detail Screen](./public/screenshots/detail.png)

![Detail Screen](./public/screenshots/detail1.png)

---

### 4. Saved Tips Screen

A dedicated board that displays all **favorite tips saved by the user**.

Tips are stored in **local storage**, ensuring persistence across sessions.

![Saved Tips Screen](./public/screenshots/savedTip.png)

---

### Hosted Demo

You can also explore the application live here:

👉 [AI-Powered Wellness Recommendation Board](https://ai-powered-wellness-board.vercel.app/)

---

## Known Issues and Improvements

### Known Issues

- **AI Output Errors**

  Sometimes the Gemini model may return malformed or incomplete JSON despite schema enforcement. This can lead to errors such as `"AI output was malformed JSON"`.

- **Emoji Inconsistency**

  In some cases, the AI returns the name of an emoji (e.g., `"smiling face"`) instead of the actual emoji character (😊).

- **Generic Error Messages**

  Error messages shown to the user are not very descriptive. For example, errors from tip generation and detail generation are currently handled in the same way.

- **Persistence Limitation**

  Local storage is used for saving tips. While this works well for a single browser, it does not support multi-device synchronization.

- **Performance Overhead**

  Since application state is managed through shared context providers, unnecessary re-renders can occur and may affect performance on lower-end devices.

- **Backend Usage and Rate Limiting**

  The serverless backend protects the Gemini API key, but additional request limits and abuse-prevention mechanisms may be required to control excessive API usage.

### Improvements

- **Better Error Handling**

  Add more specific error states (e.g., `DETAIL_FAILURE`, `TIPS_FAILURE`) with clear and user-friendly retry prompts.

- **Enhanced Persistence**

  Introduce cloud synchronization or backend storage for saved tips so users can access them across multiple devices.

- **API Usage Controls**

  Implement rate limiting, request validation, and usage monitoring to prevent excessive or unauthorized backend API requests.

- **UI/UX Polish**

  Improve screen transitions with animation libraries like **Framer Motion** for smoother interactions.

  Add accessibility features such as ARIA labels, proper semantic elements, and keyboard navigation.

- **Multi-Language Support**

  Provide recommendations in multiple languages to make the application accessible to a wider global audience.

---

## Bonus Work

Some potential enhancements that go beyond the base requirements:

- **Advanced Personalization:**

  Expand the profile with additional factors such as sleep, stress, and work-life balance to generate even more tailored tips.

- **Offline Mode:**

  Cache previously generated tips so users can view them without internet access.

- **Cloud-Based Persistence:**

  Introduce a backend database to store user preferences and saved tips, enabling synchronization across devices.

- **Enhanced AI Capabilities:**

  Explore additional AI-powered features such as wellness progress summaries, personalized routines, and contextual recommendations.

---

