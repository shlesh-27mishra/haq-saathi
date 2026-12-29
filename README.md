
# 🇮🇳 Haq Saathi

### Your Rights, Your Language.

A voice-first multilingual AI assistant that helps Indian citizens discover and understand government welfare schemes in their preferred language.

## 🎯 Problem Statement

Many citizens struggle to access government welfare schemes because of language barriers, complex eligibility requirements and limited digital literacy.

Haq Saathi aims to make government scheme information more accessible through conversational AI and voice technology.

## ✨ Features

- Personalized government scheme recommendations
- Preliminary eligibility matching
- Multilingual AI explanations
- Voice-based profile input
- Speech-to-text transcription
- AI-powered spoken explanations
- Support for Hindi, Marathi and English

## 🧠 Powered by Sarvam AI

| Technology | Purpose |
|---|---|
| Sarvam 105B | Intelligent scheme explanations |
| Saaras | Speech-to-text transcription |
| Bulbul | Text-to-speech generation |

## 🏛️ Government Schemes

- PM-KISAN
- PM Fasal Bima Yojana
- National Scholarship Portal
- PM Vishwakarma
- MGNREGA

## 🛠️ Tech Stack

- Frontend: React, Vite, CSS
- Backend: Node.js, Express
- AI: Sarvam AI APIs
- Version Control: Git and GitHub

## 🏗️ Architecture

User Voice Input
    ↓
Saaras Speech-to-Text
    ↓
User Profile and Scheme Matching
    ↓
Sarvam 105B AI Explanation
    ↓
Bulbul Text-to-Speech
    ↓
User-Friendly Response

## 🚀 Getting Started

Clone the repository:

```bash
git clone https://github.com/shlesh-27mishra/haq-saathi.git
cd haq-saathi
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
SARVAM_API_KEY=your_api_key_here
```

Start the backend:

```bash
node server.js
```

Open another terminal in the project root and start the frontend:

```bash
npm run dev
```

Visit http://localhost:5173

## 🔒 Privacy

Microphone recording requires user consent. API credentials are stored in backend environment variables and must never be committed to GitHub.

## ⚠️ Disclaimer

Haq Saathi is an informational prototype, not an official government service. Scheme recommendations are preliminary and do not guarantee eligibility. Users should verify requirements through official government sources.

## 🔮 Future Scope

- More regional languages
- Additional government schemes
- Verified government data integration
- Application guidance
- Improved accessibility

## 👨‍💻 Developer

Shlesh Mishra

Built for the Sarvam AI Year-End Hackathon 2026.

## ❤️ Vision

Making government welfare information accessible to every citizen, regardless of language or digital literacy.

**Your Rights. Your Language. Haq Saathi.**
