# Serviceman - Handyman Service Platform

A modern, AI-powered handyman service platform featuring real-time diagnostics and smart scheduling.

## Features

- AI-powered problem diagnosis using Google Gemini
- Supabase authentication and database
- Real-time booking management
- Dark mode support
- Voice input for problem descriptions
- Responsive design with Tailwind CSS
- Interactive maps with Leaflet

## Architecture Improvements

This application has been refactored for better maintainability and scalability:

### Clean Code Organization

- **Components**: Modular, reusable UI components in `src/components/`
- **Views**: Page-level components in `src/views/`
- **Services**: API and external service integrations in `src/services/`
- **Types**: TypeScript definitions in `src/types/`
- **Constants**: App-wide constants in `src/constants/`
- **Lib**: Core utilities and configurations in `src/lib/`

### Database Schema

Secure Supabase database with:
- User profiles with authentication
- Booking management system
- Row Level Security (RLS) policies for data protection

### Technology Stack

- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- Supabase for backend
- Google Generative AI for diagnostics
- Leaflet for maps

## Getting Started

### Prerequisites

- Node.js 18 or higher
- Supabase account
- Google Gemini API key

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/       # Reusable UI components
│   ├── Layout.tsx
│   ├── Navigation.tsx
│   └── Modal.tsx
├── views/           # Page components
│   └── Home.tsx
├── services/        # External services
│   └── gemini.ts
├── lib/            # Core utilities
│   └── supabase.ts
├── types/          # TypeScript definitions
│   └── index.ts
├── constants/      # App constants
│   └── index.ts
└── App.tsx         # Main application component
```

## Features in Detail

### AI Diagnosis

The app uses Google Gemini to analyze repair problems and suggest:
- Recommended service category
- Complexity level
- DIY possibility assessment

### Authentication

Secure authentication via Supabase with:
- Email/password login
- Google OAuth
- Profile management

### Booking System

- Create and manage service bookings
- Track booking status
- Rate service providers
- View booking history

### Dark Mode

Persistent dark mode support with system preference detection.

## Security

- Row Level Security on all database tables
- Secure API key management
- Authentication-based data access
- No exposed credentials in code

## Development

Run type checking:
```bash
npm run typecheck
```

Run linting:
```bash
npm run lint
```

## License

MIT
