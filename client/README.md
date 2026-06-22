# Nexora Frontend Client

**A modern React + Vite application** for the Nexora freelancer marketplace with role-based access, real-time messaging, and secure escrow payments.

## 📋 Project Overview

Nexora Client is the frontend user interface for the Nexora freelancer marketplace. It provides:

- ✅ **User Authentication** - Register, login, logout with JWT tokens
- ✅ **Role-Based UI** - Different views for freelancers, clients, and admins
- ✅ **Real-Time Messaging** - Direct messaging foundation (Socket.io ready)
- ✅ **Escrow Payment Dashboard** - Secure payment management interface
- ✅ **Responsive Design** - Mobile-first approach with Tailwind CSS
- ✅ **Protected Routes** - Automatic redirection for unauthenticated users
- ✅ **Context API** - Global state management for auth and API calls

## 🏗️ Project Structure

```
client/
├── src/
│   ├── pages/
│   │   ├── HomePage.jsx         # Landing page with feature overview
│   │   ├── LoginPage.jsx        # User authentication form
│   │   ├── RegisterPage.jsx     # Account creation with role selection
│   │   └── DashboardPage.jsx    # Role-based dashboard (protected)
│   ├── components/              # Reusable UI components (coming soon)
│   ├── context/
│   │   ├── ApiContext.jsx       # Axios HTTP client with interceptors
│   │   └── AuthContext.jsx      # User state and auth methods
│   ├── hooks/                   # Custom React hooks (coming soon)
│   ├── App.jsx                  # Main app with routing
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global Tailwind styles
├── public/                      # Static assets
├── index.html                   # HTML entry point
├── vite.config.js               # Vite build configuration
├── tailwind.config.js           # Tailwind CSS customization
├── postcss.config.js            # PostCSS plugins
├── package.json                 # Dependencies and scripts
├── .env.example                 # Environment variables template
└── .gitignore                   # Git ignore rules
```

## 🛠️ Technology Stack

| Technology | Purpose | Why |
|-----------|---------|-----|
| **React 18** | UI Library | Component-based, hooks, optimized rendering |
| **Vite** | Build Tool | 10-100x faster dev server, optimized production builds |
| **React Router v6** | Client-side Routing | SPA navigation, protected routes, nested routing |
| **Tailwind CSS** | Styling | Utility-first, rapid UI development, responsive design |
| **Axios** | HTTP Client | Promise-based, request/response interceptors |
| **Context API** | State Management | Built-in React, no external dependency overhead |

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm
- Backend server running on `http://localhost:5000`

### Installation

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your backend API URL (default is fine for local dev)

4. **Start development server**
   ```bash
   npm run dev
   ```
   App will open at `http://localhost:5173`

5. **Build for production**
   ```bash
   npm run build
   ```

## 📚 Available Routes

| Route | Component | Auth Required | Purpose |
|-------|-----------|---------------|---------|
| `/` | HomePage | ❌ | Landing page with feature overview |
| `/register` | RegisterPage | ❌ | Create new account with role selection |
| `/login` | LoginPage | ❌ | Authenticate existing users |
| `/dashboard` | DashboardPage | ✅ | Role-based user dashboard |
| `/projects` | (Coming Soon) | ✅ | Project listing and management |
| `/messages` | (Coming Soon) | ✅ | Real-time messaging |
| `/payments` | (Coming Soon) | ✅ | Escrow payment management |

## 🎯 Authentication Flow

```
User Registration/Login
         ↓
API returns JWT token
         ↓
Token stored in localStorage
         ↓
Token attached to all requests via interceptor
         ↓
Protected routes check token validity
         ↓
Redirect to /login if token expired/invalid
```

## 💾 State Management

### AuthContext
- **User Data** - Current user info (name, email, role, id)
- **JWT Token** - Session token for API authentication
- **Methods** - login(), register(), logout(), hasRole()

### ApiContext
- **API Client** - Configured axios instance
- **Interceptors** - Auto-attach tokens, handle 401 errors
- **Methods** - Wrappers for auth, projects, messages, payments endpoints

## 🎨 Styling Guide

### Tailwind CSS Classes

```jsx
// Colors
<div className="text-primary">Primary color</div>
<div className="bg-success">Success green</div>
<div className="text-danger">Danger red</div>

// Responsive
<div className="text-sm md:text-lg lg:text-xl">Responsive text</div>

// Utilities
<div className="flex items-center justify-between">Flex layout</div>
<div className="rounded-lg shadow hover:shadow-lg transition">Button styling</div>
```

### Custom Colors (tailwind.config.js)
- `primary` - #6366f1 (Indigo) - Main CTAs
- `secondary` - #8b5cf6 (Purple) - Secondary elements
- `success` - #10b981 (Green) - Success states
- `danger` - #ef4444 (Red) - Errors
- `warning` - #f59e0b (Amber) - Warnings

## 🔐 Protected Routes

```jsx
// Example: Only authenticated users see this
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>
```

If user isn't authenticated, they're redirected to `/login`.

## 📡 API Communication

### Using useApi Hook

```jsx
import { useApi } from "../context/ApiContext";

function MyComponent() {
  const api = useApi();
  
  const handleLogin = async () => {
    try {
      const response = await api.login({
        email: "user@example.com",
        password: "pass123"
      });
      console.log(response.data);
    } catch (error) {
      console.error(error);
    }
  };
  
  return <button onClick={handleLogin}>Login</button>;
}
```

### Using useAuth Hook

```jsx
import { useAuth } from "../context/AuthContext";

function MyComponent() {
  const { user, logout, hasRole } = useAuth();
  
  if (hasRole("freelancer")) {
    return <div>Freelancer-only content</div>;
  }
  
  return (
    <div>
      <p>Hello, {user?.name}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## 📦 npm Scripts

```bash
npm run dev      # Start dev server with HMR
npm run build    # Production build
npm run preview  # Preview production build locally
npm run lint     # Run ESLint (if configured)
```

## 🧪 Testing Auth Flow

1. **Register a new account**
   - Go to `/register`
   - Fill in name, email, password, select role
   - Click "Sign Up"

2. **Login with credentials**
   - Go to `/login`
   - Enter email and password
   - Click "Sign In"

3. **View dashboard**
   - Redirected to `/dashboard`
   - See role-specific content

4. **Verify token in browser**
   - Open DevTools → Application → LocalStorage
   - Check `token` and `user` keys

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| `API calls fail` | Ensure backend running on http://localhost:5000 |
| `CORS errors` | Check backend CORS settings in server.js |
| `Login redirects to /login` | Check token storage in localStorage |
| `Styles not showing` | Clear node_modules: `rm -rf node_modules && npm install` |
| `Vite dev server won't start` | Check if port 5173 is in use, or modify in vite.config.js |

## 📚 Learning Resources

- [React Documentation](https://react.dev/)
- [React Router Guide](https://reactrouter.com/)
- [Vite Guide](https://vitejs.dev/)
- [Tailwind CSS Docs](https://tailwindcss.com/)
- [Axios Interceptors](https://axios-http.com/docs/interceptors)

## 🎯 Next Steps

1. **Create Components** (`src/components/`)
   - ProjectCard, MessageBubble, EscrowWidget, etc.

2. **Add Routes**
   - Projects listing and detail pages
   - Messaging interface with Socket.io
   - Escrow payment dashboard

3. **Enhance Styling**
   - Material UI integration for advanced components
   - Custom theme with brand colors
   - Dark mode support

4. **Add Features**
   - Real-time notifications
   - Search and filtering
   - Profile management
   - File uploads

## 🤝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Create components with clear naming
3. Add JSDoc comments for complex logic
4. Test protected routes work correctly

## 📄 License

ISC

---

**Quick Checklist:**
- [ ] Backend server running on http://localhost:5000
- [ ] `npm install` completed
- [ ] `.env` file configured with API URL
- [ ] `npm run dev` starts without errors
- [ ] Can navigate through pages
- [ ] Register and login flows work
- [ ] JWT token saved in localStorage
