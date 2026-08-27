# VedaAI - AI Assessment Extraction & Answer Mapping

VedaAI is a full-stack Next.js web application designed for teachers. It automatically extracts questions from a question paper, maps them side-by-side with handwritten student answer sheets, grades the responses, generates AI insights, and highlights the exact answer region on the PDF sheet.

---

## 🚀 Quick Start Guide

### 1. Open Terminal and Go to Project Directory
```bash
cd "c:\Users\Simaran\OneDrive\Desktop\AnswerMapAi"
```

### 2. Configure Environment Variable
Ensure there is a `.env.local` file in the root folder with your Gemini API key:
```env
GEMINI_API_KEY=your_google_gemini_api_key_here
```

### 3. Run the Development Server
```bash
npm run dev
```

Open your browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🛠️ Tech Stack Used
* **Framework**: Next.js (App Router)
* **AI Model**: Google Gemini 3.6 Flash API (Multimodal Vision & Document processing)
* **Libraries**: `pdfjs-dist` (PDF rendering), `react-dropzone` (File Uploads)
* **Styling**: Vanilla CSS (Custom design tokens matching Figma design layout)

---

## 📦 Features Implemented
* **Figma-inspired UI**: Dark-sidebar layout, custom badges, responsive split layout.
* **Two-Pass AI Mapping**: Separately extracts questions first, then maps coordinates, scores, and feedback from the student's handwritten script.
* **Synchronized Highlighting**: Click on any question card to automatically scroll and overlay the visual highlight on the student script.
* **Edge-case support**: Handles out-of-order answers, unanswered questions, and multi-page answers.
