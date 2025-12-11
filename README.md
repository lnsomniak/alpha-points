# Alpha Points 🏎️

A gamified member engagement system for HBSA (Hispanic Business Student Association) at the University of Houston.

## Features

- **Points System**: Track member engagement with event attendance, participation, and leadership bonuses
- **Familia Competition**: Racing themed team competition (Ferrari, McLaren, Mercedes, Red Bull, Cadillac)
- **Plans to work with HBSA Design Officer**: Collaborating in order to create a semester specific theme
- **Activity Streaks**: ColorStack inspired weekly activity visualization
- **Leaderboard**: Individual and Familia rankings
- **Role Hierarchy**: Little → Big → Chair → Officer → President
- **Duo 2FA**: Enterprise-grade two-factor authentication using UH's Duo system
- **Admin Dashboard**: Bulk approve members, award points, manage transactions

## Tech Stack

- **Backend**: Django 6.0
- **Database**: SQLite (dev) / PostgreSQL via Supabase (prod)
- **Frontend**: Tailwind CSS
- **Authentication**: Django Auth + Duo Universal Prompt
- **Deployment**: ngrok / Cloudflare Tunnel (dev)

## Quick Start

### 1. Clone and Install

```bash
git clone https://github.com/insomniak/alpha-points.git
cd alpha-points
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your credentials 
```

### 3. Run Migrations & Seed Data

```bash
python manage.py migrate
python manage.py seed_demo
```

### 4. Start Server

```bash
python manage.py runserver
```

Visit `http://localhost:8000`

## Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | sergio | alphapoints2024 |
| Officer | president | officer2024 |
| Big | big_alex | big2024 |
| Member | little_sirena | member2024 |

## Project Structure

```bash
alpha_points/
├── alpha_points/       # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── core/               # Main application
│   ├── models.py       # Student, Familia, PointTransaction, etc.
│   ├── views.py        # Dashboard, leaderboard, Duo auth
│   ├── admin.py        # Custom admin with batch actions
│   ├── duo_auth.py     # Duo Universal Prompt integration
│   └── templates/      # Racing-themed UI
├── manage.py
└── requirements.txt
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Django secret key |
| `DEBUG` | True for development |
| `DUO_INTEGRATION_KEY` | From Duo Admin Panel |
| `DUO_SECRET_KEY` | From Duo Admin Panel |
| `DUO_API_HOSTNAME` | From Duo Admin Panel |
| `DUO_REDIRECT_URI` | Callback URL |

## Roadmap

- [ ] Supabase PostgreSQL migration
- [ ] Google Forms attendance sync
- [ ] QR code pit pass system
- [ ] Email notifications
- [ ] Mobile responsive redesign

## Built With 🇲🇽 Pride

Created by Sergio Hernandez for HBSA @ University of Houston

---

*"La familia siempre gana"*
[EOF]
