# AI Test Case Generator

A full-stack web application that uses the OpenAI API to automatically generate high-quality software test cases from user stories, requirements, or feature descriptions.

## Tech Stack
- **Frontend:** React, Tailwind CSS, Framer Motion, Lucide React
- **Backend:** Node.js, Express, Vite (Middleware)
- **AI:** OpenAI API (gpt-5-nano)
- **Validation:** Zod
- **Export:** PapaParse (CSV), SheetJS (Excel)

## How to Run Locally

1. **Clone the repository** (if applicable) or download the source code.
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Set up environment variables:**
   - Copy `.env.example` to `.env`.
   - Add your OpenAI API key to the `.env` file:
     ```env
     OPENAI_API_KEY="sk-proj-..."
     ```
4. **Start the development server:**
   ```bash
   npm run dev
   ```
5. **Open your browser:**
   Navigate to `http://localhost:3000` to use the application.

## Building for Production

To build the application for production, run:
```bash
npm run build
```

Then, you can start the production server:
```bash
NODE_ENV=production node server.js
```
(Note: You may need to compile `server.ts` to `server.js` first using `tsc` or use `tsx server.ts` in production depending on your deployment setup.)
