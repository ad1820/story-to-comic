# StoryToComic

A full-stack MERN application that converts text stories or PDFs into comic-style images using AI (OpenAI/Gemini) orchestrated by LangChain and LangGraph.

## Features

- **Story Upload**: Upload text or PDF files.
- **AI Processing**: Automatically chunks text, summarizes scenes, and generates comic images.
- **LangGraph Workflow**: Sequential and parallel processing for efficient generation.
- **Job Queues**: Redis + BullMQ for background processing.
- **Authentication**: Secure JWT-based auth.
- **Interactive UI**: Real-time progress tracking and chunk regeneration.

## Tech Stack

- **Frontend**: React, TailwindCSS, React Query, React Hook Form.
- **Backend**: Node.js, Express, MongoDB, Redis, BullMQ.
- **AI**: LangChain, LangGraph, OpenAI, Google Gemini.
- **Storage**: Cloudinary.

## Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)
- Redis (Local or Docker)
- Cloudinary Account
- OpenAI / Gemini API Keys

## Setup

1.  **Clone the repository**
    ```bash
    git clone <repo-url>
    cd StoryToComic
    ```

2.  **Server Setup**
    ```bash
    cd server
    npm install
    cp .env.example .env
    # Edit .env with your API keys and credentials
    ```

3.  **Client Setup**
    ```bash
    cd ../client
    npm install
    ```

4.  **Run Infrastructure (MongoDB & Redis)**
    If you have Docker installed:
    ```bash
    docker-compose up -d
    ```

5.  **Start the Application**

    *Terminal 1 (Server & Workers):*
    ```bash
    cd server
    npm run dev
    # Note: You might need to run workers separately if not integrated in dev script
    # node src/workers/index.js
    ```

    *Terminal 2 (Client):*
    ```bash
    cd client
    npm run dev
    ```

<!-- ## API Endpoints

- `POST /auth/register`: Register new user.
- `POST /auth/login`: Login user.
- `POST /story/upload`: Upload story (multipart/form-data).
- `GET /story/status/:id`: Check processing status.
- `GET /story/result/:id`: Get final comic chunks.
- `POST /story/chunk/:id/regenerate`: Regenerate a specific panel. -->

## Seeding Data

To seed a test user:
```bash
cd server
node src/scripts/seed.js
```
