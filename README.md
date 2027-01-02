<div align="center">

<br/>

<a href="https://github.com/Abhishek102501/Studix-Web-App">
  <img src="client/public/studix-logo.svg" alt="Studix Logo" width="110" height="110"/>
</a>

# 🎓 Studix

### The Next-Generation Real-Time Collaborative Academic Workspace

[![Version](https://img.shields.io/badge/version-1.0.0-8b5cf6?style=for-the-badge)](https://github.com/Abhishek102501/Studix-Web-App)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20-43853D?style=for-the-badge&logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-black?style=for-the-badge&logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-black?style=for-the-badge&logo=socket.io)](https://socket.io/)

<br/>

**A unified digital workspace that brings students together through collaborative study rooms, real-time communication, shared notes, task management, voice channels and AI-powered academic assistance.**

<br/>

🌐 **[Live Demo](https://studix-frontend.onrender.com/)**

<br/>

[✨ Explore Features](#-core-features) •
[📸 Screenshots](#-application-preview) •
[🏗 Architecture](#-system-architecture) •
[⚡ Installation](#-getting-started) •
[📡 API Reference](#-api-reference)

<br/>

</div>

---

# 📌 Table of Contents

1. [About Studix](#-about-studix)
2. [Problem Statement](#-problem-statement)
3. [Project Objectives](#-project-objectives)
4. [Core Features](#-core-features)
5. [Application Preview](#-application-preview)
6. [Technology Stack](#-technology-stack)
7. [System Architecture](#-system-architecture)
8. [Project Structure](#-project-structure)
9. [Database and Cloud Services](#-database-and-cloud-services)
10. [Getting Started](#-getting-started)
11. [Environment Configuration](#-environment-configuration)
12. [API Reference](#-api-reference)
13. [Real-Time Communication](#-real-time-communication)
14. [Security](#-security)
15. [Deployment](#-deployment)
16. [Future Enhancements](#-future-enhancements)
17. [License](#-license)

---

# 🎯 About Studix

**Studix** is a real-time collaborative academic workspace designed to improve how students communicate, collaborate and manage their academic activities.

Traditional online learning often requires students to switch between multiple applications for messaging, document editing, task management, file sharing and online meetings.

Studix brings these essential activities together in one platform.

Students can create or join dedicated study rooms, communicate through real-time messaging, collaborate on notes, manage shared tasks, participate in voice conversations and receive assistance from an integrated AI study buddy.

The platform combines the **MERN ecosystem with real-time communication technologies and cloud services** to deliver an interactive collaborative learning experience.

### 🌐 Live Application

https://studix-frontend.onrender.com/

### 💻 GitHub Repository

https://github.com/Abhishek102501/Studix-Web-App

---

# ❗ Problem Statement

Students frequently depend on multiple disconnected applications to manage their collaborative academic activities.

For example:

- Messaging applications for group discussions.
- Document editors for collaborative note-taking.
- Task management applications for tracking assignments.
- Video conferencing tools for online discussions.
- AI platforms for academic assistance.

Switching between these platforms creates unnecessary complexity, interrupts workflows and makes academic collaboration less organized.

### Proposed Solution

Studix provides a centralized academic collaboration platform where students can communicate, share knowledge, organize tasks and work together in real time.

It aims to reduce application switching and create a more connected digital learning environment.

---

# 🎯 Project Objectives

The primary objectives of Studix are:

1. Develop a centralized platform for academic collaboration.
2. Enable students to create and join collaborative study rooms.
3. Provide real-time messaging and communication.
4. Implement simultaneous collaborative note editing.
5. Enable shared task management.
6. Integrate AI-powered academic assistance.
7. Provide real-time user presence and activity tracking.
8. Support voice communication through WebRTC.
9. Provide a responsive and user-friendly interface.
10. Maintain secure authentication and controlled access to study rooms.

---

# ✨ Core Features

## 1. 🔐 Authentication System

- Email and password authentication.
- Google authentication.
- Firebase Authentication integration.
- User profile management.
- Protected application access.

## 2. 🏠 Collaborative Dashboard

- Centralized workspace dashboard.
- Recent study rooms.
- Public room exploration.
- Quick access to collaborative spaces.
- Interactive user interface.

## 3. ➕ Study Room Management

- Create new study rooms.
- Join existing rooms using invitation codes.
- Public and private room options.
- Room member management.
- Organized collaborative environments.

## 4. 📝 Real-Time Collaborative Notes

- Simultaneous document editing.
- Rich-text editing using TipTap.
- Yjs CRDT-based synchronization.
- Collaborative editing without traditional document-locking workflows.
- Shared academic notes.

## 5. 💬 Real-Time Messaging

- Instant messaging using Socket.IO.
- Room-based communication.
- Message history.
- Emoji reactions.
- Voice message support.
- Typing indicators.

## 6. 🎙️ Voice Communication

- Peer-to-peer audio communication.
- WebRTC integration.
- Socket.IO signaling.
- Microphone controls.
- Participant presence.
- Interactive voice interface.

## 7. 🤖 AI Study Buddy

- AI-powered academic assistance.
- Contextual study support.
- Explanation of academic concepts.
- Assistance with formulas and code.
- LaTeX formula rendering.
- Conversation history.

## 8. ✅ Collaborative Task Management

- Shared task management.
- Task creation and tracking.
- Real-time task synchronization.
- Collaborative academic planning.

## 9. 👥 Live User Presence

- Online user indicators.
- Active participant tracking.
- Redis-based presence management.
- Room activity monitoring.

---

# 📸 Application Preview

<div align="center">

| Authentication & Landing | Main Dashboard |
|:---:|:---:|
| ![Authentication](./image.png) | ![Dashboard](./image2.png) |

| Study Room Creation | Collaborative Notes |
|:---:|:---:|
| ![Study Rooms](./image3.png) | ![Collaborative Notes](./image4.png) |

| Real-Time Chat | Voice Communication |
|:---:|:---:|
| ![Chat](./image5.png) | ![Voice](./image6.png) |

| AI Study Buddy | User Presence |
|:---:|:---:|
| ![AI Assistant](./image7.png) | ![Presence](./image8.png) |

</div>

---

# 🛠 Technology Stack

Studix uses a hybrid MERN architecture with additional cloud services for authentication, collaboration and real-time functionality.

## Frontend

| Technology | Purpose |
|---|---|
| React.js 19 | User interface development |
| Vite 7 | Frontend development and build tooling |
| Tailwind CSS | Responsive styling |
| Framer Motion | UI animations |
| Zustand | Global state management |
| TipTap | Rich-text editor |
| Yjs | Collaborative document synchronization |
| Socket.IO Client | Real-time communication |
| Recharts | Data visualization |
| Radix UI | Accessible UI components |
| Lucide React | Icons |

## Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend API development |
| MongoDB Atlas | Database management |
| Mongoose | MongoDB object modeling |
| Socket.IO | Real-time communication |
| Firebase Admin SDK | Authentication verification |
| Upstash Redis | Presence and caching |
| Supabase Storage | File and media storage |

## Additional Technologies

| Technology | Purpose |
|---|---|
| Firebase Authentication | User authentication |
| Firebase Firestore | Cloud-based data synchronization |
| WebRTC | Peer-to-peer voice communication |
| Docker | Containerization |
| Git & GitHub | Version control and source management |
| Render | Application deployment |

---

# 🏗 System Architecture

Studix follows a client-server architecture with additional cloud integrations.

```text
                  ┌──────────────────────────┐
                  │       STUDIX USER        │
                  │        Browser           │
                  └────────────┬─────────────┘
                               │
                               ▼
                  ┌──────────────────────────┐
                  │      REACT FRONTEND      │
                  │                          │
                  │ React + Vite             │
                  │ Tailwind CSS             │
                  │ Zustand                  │
                  │ TipTap + Yjs             │
                  └────────────┬─────────────┘
                               │
                       HTTPS / WebSocket
                               │
                               ▼
                  ┌──────────────────────────┐
                  │    NODE.JS + EXPRESS     │
                  │                          │
                  │ REST API                 │
                  │ Authentication           │
                  │ Socket.IO                │
                  │ Business Logic           │
                  └────────────┬─────────────┘
                               │
             ┌─────────────────┼─────────────────┐
             │                 │                 │
             ▼                 ▼                 ▼
      ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
      │  MongoDB    │   │  Firebase   │   │   Redis     │
      │  Atlas      │   │             │   │             │
      │             │   │ Auth        │   │ Presence    │
      │ Users       │   │ Firestore   │   │ Caching     │
      │ Rooms       │   │             │   │             │
      │ Messages    │   │             │   │             │
      └─────────────┘   └─────────────┘   └─────────────┘
                               │
                               ▼
                       ┌───────────────┐
                       │ Supabase      │
                       │ Storage       │
                       └───────────────┘
```

### Architecture Overview

**Frontend Layer:** Handles user interactions, application rendering, state management and collaborative editing.

**Backend Layer:** Handles REST APIs, business logic, authentication verification and real-time event communication.

**Database Layer:** MongoDB stores application data, while Firebase Firestore supports cloud-based synchronization.

**Real-Time

**Real-Time Layer:** Socket.IO carries chat, presence and room events;
Yjs synchronises collaborative notes; WebRTC handles peer-to-peer voice.

---

# ⚡ Getting Started

## Prerequisites

- Node.js 20+ and npm
- MongoDB Atlas cluster (connection string)
- Firebase project (Authentication + Firestore) and a service-account key
- Optional: Upstash Redis (presence/caching), Supabase Storage (files),
  Groq API key (AI Study Buddy)

## Installation

```bash
git clone https://github.com/Abhishek102501/Studix-Web-App.git
cd Studix-Web-App
npm run install:all        # installs client + server dependencies
```

Create `server/.env` (never commit it):

```bash
PORT=5000
NODE_ENV=development
MONGO_URI=<your MongoDB Atlas connection string>
CLIENT_ORIGIN=http://localhost:5173
FIREBASE_PROJECT_ID=<your Firebase project id>
GOOGLE_APPLICATION_CREDENTIALS=<path to service-account JSON>
REDIS_ENABLED=false        # set true + REDIS_URL to enable presence cache
GROQ_API_KEY=<optional, enables AI Study Buddy>
```

Create `client/.env`:

```bash
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=<your Firebase web api key>
VITE_FIREBASE_AUTH_DOMAIN=<project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your Firebase project id>
VITE_FIREBASE_STORAGE_BUCKET=<project>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<sender id>
VITE_FIREBASE_APP_ID=<app id>
```

Run both tiers:

```bash
npm run dev                # client + server together
# or separately: npm run dev:client / npm run dev:server
```

## 📡 API Reference

REST routes are mounted under the Express server (`server/routes/`) and
real-time events run over Socket.IO (`server/sockets/`). Authenticated
requests carry a Firebase ID token, verified server-side with the
Firebase Admin SDK.

---

# ⚠️ Status & Honest Limitations

- Live demo runs on Render's free tier — first load after inactivity
  can take ~30–60s (cold start). It is a portfolio deployment, not a
  production SLA service.
- Voice channels are peer-to-peer WebRTC; quality depends on both
  peers' networks and there is no TURN relay configured by default.
- AI Study Buddy requires a Groq API key; without one that feature is
  unavailable while the rest of the app works.
- Redis presence and Supabase file storage are optional integrations —
  the app degrades gracefully without them, with reduced presence
  accuracy / file features.

# 👤 Author

**Abhishek Dubey** — MCA '27, KIET Ghaziabad ·
[Portfolio](https://chiku-portfolio-silk.vercel.app/) ·
[GitHub](https://github.com/Abhishek102501) ·
[LinkedIn](https://www.linkedin.com/in/abhishek-dubey-jd/)
