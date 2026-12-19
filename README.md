# SupportIQ – AI Customer Support Platform

An intelligent customer support platform that uses Machine Learning to automatically classify support tickets, manage customer queries, track SLA performance, and monitor agent productivity.

## 🚀 Live Demo

- **Frontend:** https://support-iq-alpha.vercel.app
- **Backend:** https://supportiq-lv9q.onrender.com

## ✨ Features

- **AI Ticket Classification:** Automatically detects ticket categories using Python Machine Learning.
- **AI-Powered Ticket Routing:** Helps assign support tickets to agents.
- **Ticket Management:** Create, view, and manage customer support tickets.
- **SLA Tracking:** Monitor ticket status and resolution performance.
- **Agent Performance Dashboard:** Track agent productivity and ticket resolution.
- **Customer History:** View customer support history.
- **Customer Satisfaction:** Collect and analyze customer feedback.
- **Analytics Dashboard:** View support statistics and performance.
- **AI Assistant:** Provides assistance for customer support queries.
- **Settings:** Manage application preferences.

## 🛠️ Tech Stack

**Frontend**
- Next.js
- React.js
- JavaScript
- Tailwind CSS
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- REST API

**Database**
- MongoDB Atlas
- Mongoose

**Machine Learning**
- Python
- Machine Learning Ticket Classification

**Deployment**
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## 🤖 AI Ticket Classification

SupportIQ uses Python Machine Learning to analyze customer ticket descriptions and automatically predict the ticket category.

Example:

- Input: Payment not working
- Predicted Category: Payment
- Confidence: 91.39%

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/pugalbyte/SupportIQ.git
cd SupportIQ
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Run Frontend

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 4. Backend Setup

```bash
cd backend
npm install
```

Configure your backend environment variables in a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
node server.js
```

Keep your database credentials private. Never upload `.env` files to GitHub.

## 🌐 Deployment

- Frontend deployed using Vercel.
- Backend deployed using Render.
- Database hosted on MongoDB Atlas.

## 🎯 Project Objective

To develop a smart customer support platform that improves ticket management, automates ticket classification, tracks service-level agreements, and provides useful insights into agent performance and customer satisfaction.

## 👨‍💻 Developer

**Pugalesh.P**

B.Tech – Information Technology

GitHub: https://github.com/pugalbyte

---

⭐ If you find this project useful, consider giving it a star!
