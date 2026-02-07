# 🚀 Deployment Guide for Serviceman App

## Quick Setup

### 1. Local Development

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Add your API keys to .env file
# Then start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### 2. GitHub Pages Deployment (Automatic)

Your app is now configured to deploy automatically to GitHub Pages!

#### Required Setup:

1. **Enable GitHub Pages:**
   - Go to your repository Settings
   - Navigate to "Pages" section
   - Under "Source", select "GitHub Actions"

2. **Add Environment Secrets:**
   - Go to Settings → Secrets and variables → Actions
   - Add the following secrets:
     - `VITE_SUPABASE_URL` - Your Supabase project URL
     - `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key
     - `VITE_GOOGLE_AI_API_KEY` - Your Google AI API key

3. **Deploy:**
   - Push to main branch or manually trigger workflow
   - Your app will be live at: `https://DevTeam-droid.github.io/project/`

### 3. Alternative Deployment Options

#### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

#### Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod
```

## Environment Variables

Required environment variables:
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous/public key
- `VITE_GOOGLE_AI_API_KEY` - Google Generative AI API key

## Build Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Database:** Supabase
- **AI:** Google Generative AI
- **Maps:** Leaflet
- **Icons:** Lucide React
