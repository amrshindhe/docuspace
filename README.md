# DocuSpace

**The open-source Confluence alternative where every page is a Google Doc.**

> Stop duplicating content between your wiki and your docs. DocuSpace turns your existing Google Docs, Sheets, and Slides into a structured, Confluence-style knowledge base — with spaces, page hierarchies, author tracking, and search. Fully self-hostable. Setup in 5 minutes.

---

## Why DocuSpace?

| | Confluence | Notion | **DocuSpace** |
|---|---|---|---|
| Editor | Proprietary | Proprietary | **Google Docs / Sheets / Slides** |
| Self-hostable | ✅ (paid) | ❌ | **✅ free** |
| Google Workspace native | ❌ | ❌ | **✅** |
| Spaces + page hierarchy | ✅ | Partial | **✅** |
| Per-seat pricing | $$$  | $$ | **free** |
| Works with existing docs | ❌ | ❌ | **✅** |

Your team already lives in Google Docs. DocuSpace just gives those docs a home.

---

## Features

- **Spaces** — Organize knowledge into team spaces (Engineering, HR, Product…), just like Confluence
- **Page tree** — Nested page hierarchy with collapsible sidebar navigation
- **Google Docs embedded** — Every page renders a real, editable Google Doc/Sheet/Slides inside the wiki
- **Create docs from the wiki** — Click "New Page" → DocuSpace creates a new Google Doc in your Drive automatically
- **Link existing docs** — Paste any Google Doc URL to bring it into the wiki instantly
- **Author & date tracking** — See who created each page and when
- **Full-text search** — Search page titles across all spaces in real time
- **Subpages** — Deeply nest pages under each other, just like Confluence's page tree
- **Google OAuth** — One-click sign-in, no password management
- **Self-hostable** — Run it on your own server with 5 env vars

---

## Quick Start

### Prerequisites

- Node.js 18+
- A Google Cloud project with **Google Drive API** enabled

### 1. Clone

```bash
git clone https://github.com/your-username/docuspace.git
cd docuspace
npm install
```

### 2. Configure Google OAuth (5 min)

1. Go to [console.cloud.google.com](https://console.cloud.google.com/)
2. Create or select a project
3. Enable **Google Drive API** (`APIs & Services → Enable APIs`)
4. Go to `APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID`
   - Application type: **Web application**
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Copy your **Client ID** and **Client Secret**

### 3. Set up environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="file:./db.sqlite"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

### 4. Initialize database & run

```bash
npm run db:push   # creates the local SQLite database
npm run dev       # starts at http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000), sign in with Google, and start building your wiki.

---

## How It Works

```
Your Google Drive           DocuSpace
─────────────────           ─────────────────────────────────────
                            ┌─────────────────────────────────────┐
  📄 RFC: New Auth System   │ Engineering Space                   │
  📊 Q1 OKRs               │ ├── 📄 RFC: New Auth System  ←──────┤──── embedded Google Doc
  📄 Onboarding Guide  ────▶│ ├── 📄 Onboarding Guide            │
  📊 Headcount Sheet        │ HR Space                            │
                            │ ├── 📊 Headcount Sheet   ◀─────────┤──── embedded Google Sheet
                            └─────────────────────────────────────┘
```

DocuSpace is purely an **organizational layer** on top of Google Docs. It doesn't copy or store document content — it just displays your existing Google Docs inside a structured wiki UI.

---

## Embedding & Sharing

For a Google Doc to render in the embedded view, it needs to be shared:
- **Within Google Workspace domain**: Share with your organization
- **Public docs**: "Anyone with the link" → Viewer/Editor

When you create a new doc via DocuSpace ("Create new" mode), it's created in the authenticated user's Google Drive. Set sharing permissions in Google Drive as usual.

---

## Production Deployment

### Switch to PostgreSQL

In `prisma/schema.prisma`, change:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Update `.env`:
```env
DATABASE_URL="postgresql://user:password@host:5432/docuspace"
NEXTAUTH_URL="https://your-domain.com"
```

### Deploy options

**Vercel** (easiest):
```bash
vercel deploy
```

**Railway / Render / Fly.io**: Works out of the box with any Node.js environment.

**Docker**: Coming soon.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router) |
| Database | [Prisma](https://prisma.io) + SQLite / PostgreSQL |
| Auth | [NextAuth v4](https://next-auth.js.org) + Google OAuth |
| Google Docs | [Google Drive API](https://developers.google.com/drive) |
| Styling | [Tailwind CSS](https://tailwindcss.com) |
| Language | TypeScript |

---

## Roadmap

- [ ] Invite team members to spaces
- [ ] Page comments
- [ ] Page version history
- [ ] Keyboard shortcuts
- [ ] Dark mode
- [ ] Docker Compose setup
- [ ] Slack / email notifications
- [ ] Public space sharing

---

## Contributing

Contributions are welcome! Please open an issue first to discuss what you'd like to change.

```bash
git clone https://github.com/your-username/docuspace.git
cd docuspace
cp .env.example .env   # fill in your Google OAuth creds
npm install
npm run db:push
npm run dev
```

---

## License

[MIT](LICENSE) — free to use, self-host, and modify.

---

<p align="center">
  Built as an open alternative to Confluence for teams that live in Google Docs.
</p>
