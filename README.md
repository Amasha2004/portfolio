# 🚀 Amasha's Portfolio

A personal portfolio website built with **Flask** and **Python**, featuring a dark dashboard layout, 3D animations, and live GitHub integration.

## 🌐 Live Demo
[Coming soon]

---

## ✨ Features

- **Three.js 3D Hero Scene** — floating metallic nodes with dynamic PointLight that follows your mouse
- **GSAP ScrollTrigger** — cinematic scroll animations throughout the page
- **Live GitHub Heatmap** — real contribution data pulled via GitHub GraphQL API
- **Interactive Terminal** — type commands like `whoami`, `skills`, `projects` to learn about me
- **Typewriter Effect** — animated role cycling in the hero heading
- **3D Tilt Cards** — project cards tilt toward your cursor with a light shine effect
- **Particle Cursor Trail** — glowing blue particles follow your mouse
- **Infinite Skills Marquee** — two-row auto-scrolling tech stack with Devicons
- **Responsive Sidebar Layout** — clean dark dashboard design

---

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| Backend | Python, Flask, SQLAlchemy |
| Frontend | HTML5, CSS3, JavaScript |
| 3D / Animation | Three.js, GSAP, ScrollTrigger |
| API | GitHub GraphQL API |
| Deployment | Render |

---

## 📁 Projects Featured

### EduTrack
> Full-stack Student Management System

- Role-based access control (Admin, Teacher, Student)
- Grade and attendance analytics with Chart.js
- PDF transcript generation with ReportLab
- Email notification system with Flask-Mail
- **Stack:** Flask · SQLite · SQLAlchemy · Chart.js · Jinja2

### ArtisanTrace
> Blockchain-backed product authenticity tracker

- QR code generation and scanning for product verification
- Solidity smart contract for blockchain integrity
- Admin dashboard for artisan product management
- **Stack:** Flask · SQLAlchemy · Solidity · Web3 · QR Codes

---

## 📦 Run Locally

**1. Clone the repository**
```bash
git clone https://github.com/your-username/portfolio.git
cd portfolio
```

**2. Install dependencies**
```bash
pip install -r requirements.txt
```

**3. Set up environment variables**
```bash
cp .env.example .env
```
Then edit `.env` and add your credentials.

**4. Run the app**
```bash
python app.py
```

Visit `http://127.0.0.1:5000` in your browser.

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

GITHUB_TOKEN=your_github_personal_access_token
GITHUB_USERNAME=your_github_username

To get a GitHub token:
1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate a new token with `read:user` scope
3. Paste it in your `.env` file

> ⚠️ Never commit your `.env` file. It is already listed in `.gitignore`.

---

## 📂 Project Structure

portfolio/
├── app.py              # Flask routes and API endpoints
├── requirements.txt    # Python dependencies
├── .env                # Environment variables (not committed)
├── .env.example        # Template for environment variables
├── data/
│   └── projects.json   # Project data (add new projects here)
├── static/
│   ├── css/
│   │   └── style.css   # All styles
│   ├── js/
│   │   └── main.js     # Three.js, GSAP, animations
│   └── images/         # Project screenshots and assets
└── templates/
├── base.html        # Shared layout
├── index.html       # Home page
├── projects.html    # Projects listing
├── project_detail.html
├── about.html
├── contact.html
└── 404.html

---

## 🚢 Deployment

This project is deployed on **Render**:

1. Push your code to GitHub
2. Connect your repo to Render
3. Set environment variables in Render dashboard
4. Deploy — Render auto-deploys on every push

---

## 📬 Contact

- **GitHub:** [github.com/Amasha2004](https://github.com/Amasha2004)
- **LinkedIn:** [linkedin.com/in/amasha-jayasinghe-18a2732b6](https://linkedin.com/in/amasha-jayasinghe-18a2732b6)

---

*Built with using Flask and Three.js*