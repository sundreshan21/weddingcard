# 💍 Wedding Invitation

A beautiful, full-stack digital wedding invitation with RSVP functionality, live blessings wall, countdown timer, and photo gallery — powered by **Node.js + Express + MongoDB**.

---

## ✨ Features

- 🎬 Cinematic intro screen with ambient video & particles
- 💌 RSVP form with MongoDB persistence
- 🙏 Live blessings wall (guest messages)
- ⏳ Live countdown to the wedding day
- 📸 Photo gallery with lightbox
- 🎵 Background music toggle
- 📱 Fully responsive design

---

## 🗂 Project Structure

```
wedding-invitation/
├── public/               ← Frontend (served statically by Express)
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── assets/           ← Images, videos, audio
├── server.js             ← Express backend + MongoDB API
├── package.json
├── .env                  ← 🔒 NOT committed (see .env.example)
├── .env.example          ← Template for environment variables
├── .gitignore
└── guestlist.json        ← Auto-generated backup (not committed)
```

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/your-username/wedding-invitation.git
cd wedding-invitation
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
# Copy the template
cp .env.example .env
# Then edit .env and fill in your MongoDB URI
```

### 4. Run the server
```bash
npm start
```

Open your browser at **http://localhost:8080** 🎉

---

## 🌐 Deployment

This project is ready to deploy on any Node.js hosting platform:

| Platform      | Command / Notes                                         |
|---------------|---------------------------------------------------------|
| **Render**    | Set `npm start` as the start command, add env vars      |
| **Railway**   | Connect repo, set `PORT` and `MONGO_URI` env vars       |
| **Heroku**    | `git push heroku main`, set config vars via CLI/UI      |
| **Vercel**    | Not recommended (serverless) — use Render/Railway       |

> Make sure to add `MONGO_URI` and `PORT` in your host's **environment variables** settings.

---

## 🔒 Security Notes

- `.env` is listed in `.gitignore` — it will **never** be committed.
- Copy `.env.example` → `.env` and add your real credentials locally.
- Never share your real `MONGO_URI` publicly.

---

## 🛠 Tech Stack

- **Frontend**: HTML5, Vanilla CSS, Vanilla JS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (via Mongoose)
- **Hosting-ready**: Render / Railway / Heroku

---

*Made with ❤️ for Sundreshan & Priyanka*
