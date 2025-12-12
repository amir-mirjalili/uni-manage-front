# University Course Scheduling System - Frontend

A React + TypeScript frontend application for managing university course scheduling, integrated with a Nest.js backend API.

## Features

- **Course Management**: Create, edit, and delete courses with prerequisites and co-requisites
- **Professor Management**: Manage professors with availability time slots and preferred days
- **Student Group Management**: Create and manage student groups with entry year, major, and term information
- **Class Section Management**: Link courses, professors, and student groups into class sections
- **Schedule Entry Management**: Create schedule entries for class sections with day, time, and room
- **Weekly Schedule View**: Visual calendar showing all scheduled classes with filtering capabilities

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **date-fns** - Date utilities

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Backend API running on `http://localhost:3000`

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/
│   ├── courses/          # Course CRUD components
│   ├── professors/       # Professor CRUD components
│   ├── student-groups/   # Student Group CRUD components
│   ├── class-sections/   # Class Section CRUD components
│   ├── schedule-entries/ # Schedule Entry CRUD components
│   ├── schedule/         # Weekly schedule calendar view
│   └── shared/           # Reusable components (Modal, Button, etc.)
├── services/
│   └── api.ts            # API service layer with axios
├── types/
│   └── index.ts          # TypeScript types and interfaces
├── utils/
│   └── validation.ts     # Form validation utilities
├── hooks/
│   └── useApi.ts         # Custom hook for API calls
├── App.tsx               # Main app component with routing
└── main.tsx              # Entry point
```

## API Integration

The frontend communicates with the backend API at `http://localhost:3000`. All API calls are handled through the `apiService` in `src/services/api.ts`.

### API Endpoints Used

- `/courses` - Course management
- `/professors` - Professor management
- `/student-groups` - Student group management
- `/class-sections` - Class section management
- `/schedule-entries` - Schedule entry management

## Features Overview

### Course Management
- Create courses with code, title, units, hours, and course type
- Set prerequisites and co-requisites
- View course relationships

### Professor Management
- Create professors (FacultyMember or Visiting)
- Set availability time slots
- Configure preferred days
- Set unit ranges (min/max)

### Student Group Management
- Create student groups with entry year, major, term number, and population

### Class Section Management
- Link courses, professors, and student groups
- Mark sections as "fixed" (manually edited)
- Assign/unassign professors

### Schedule Entry Management
- Create schedule entries with day, time, and room
- Time format: HH:mm (24-hour)
- Visual conflict detection in calendar view

### Weekly Schedule View
- Visual calendar showing all scheduled classes
- Filter by professor, course, or student group
- Color-coded entries for easy identification
- Time slots from 8:00 to 20:00

## Validation

The application includes client-side validation matching backend rules:

- Course codes must match pattern (e.g., CS401)
- Units, hours, and population must be positive integers
- Entry year must be between 1300-1500 (Persian calendar)
- Time format must be HH:mm (24-hour)
- Time ranges must be valid (end > start)

## Error Handling

- API errors are displayed to users with clear messages
- Loading states are shown during API calls
- Form validation provides immediate feedback

## Development

### Adding New Features

1. Create types in `src/types/index.ts`
2. Add API methods in `src/services/api.ts`
3. Create components in appropriate directories
4. Add routes in `src/App.tsx`

### Code Style

- Use TypeScript for all files
- Follow React best practices (hooks, functional components)
- Use inline styles for simplicity (can be migrated to CSS modules or styled-components later)

## License

MIT

