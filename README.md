# CloudWise

### Smart Cloud Cost Estimation and Management

CloudWise is a web-based platform designed to help users estimate cloud infrastructure costs through an intuitive dashboard and manage their accounts securely.

**Live Demo:** https://cloudwise-vg.vercel.app

## Features

- Cloud cost estimation through an interactive calculator.
- User registration and authentication.
- Login and logout functionality.
- Personalized dashboard.
- Responsive user interface.
- Cloud-based deployment.

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| TypeScript | Type safety |
| Neon | PostgreSQL database and authentication |
| Vercel | Deployment and hosting |

## Getting Started

Clone the repository:

```bash
git clone https://github.com/VaishnaviGupta05/cloudwise.git
cd cloudwise
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
NEON_AUTH_BASE_URL=your_neon_auth_url
NEON_AUTH_COOKIE_SECRET=your_32_character_or_longer_secret
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment Variables

- `NEON_AUTH_BASE_URL`: Neon Auth endpoint.
- `NEON_AUTH_COOKIE_SECRET`: Secret used for authentication cookies.

Never commit `.env.local` or expose authentication secrets publicly.

## Deployment

CloudWise is deployed on Vercel and connected to GitHub for automated deployments.

## Author

**Vaishnavi Gupta**

- GitHub: https://github.com/VaishnaviGupta05
- Live Project: https://cloudwise-vg.vercel.app

---

Developed as a cloud cost estimation and management platform.
