# Frontend Deployment Guide 🚀

## Quick Setup

### 1. Environment Configuration

**For Development:**
```bash
# frontend/.env
VITE_API_BASE_URL=http://localhost:3001
```

**For Production:**
```bash
# Set in your deployment platform (Render.com/Vercel/Netlify)
VITE_API_BASE_URL=https://your-backend-url.onrender.com
```

### 2. Deploy Frontend on Render.com

1. **Create New Static Site**
   - Connect your GitHub repository
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Publish Directory: `dist`

2. **Environment Variables**
   ```
   VITE_API_BASE_URL=https://namaste-icd-11-backend.onrender.com
   ```

3. **Deploy Settings**
   - Auto-Deploy: `Yes`
   - Branch: `main`

### 3. Deploy Frontend on Vercel

1. **Connect Repository**
   - Import from GitHub: `Rupendra0/NAMASTE-ICD-11`
   - Framework: `Vite`
   - Root Directory: `frontend`

2. **Environment Variables**
   ```
   VITE_API_BASE_URL=https://namaste-icd-11-backend.onrender.com
   ```

3. **Build Settings**
   - Build Command: `npm run build`
   - Output Directory: `dist`

### 4. Deploy Frontend on Netlify

1. **Site Settings**
   - Base Directory: `frontend`
   - Build Command: `npm run build`
   - Publish Directory: `frontend/dist`

2. **Environment Variables**
   ```
   VITE_API_BASE_URL=https://namaste-icd-11-backend.onrender.com
   ```

## 🔧 Configuration Details

### API URL Resolution
The frontend automatically resolves API URLs:

- **Development**: Uses `VITE_API_BASE_URL` or defaults to `http://localhost:3001`
- **Production**: Uses `VITE_API_BASE_URL` or attempts to derive from domain
- **API Calls**: Automatically appends `/api` to base URL

### Build Commands
```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Troubleshooting

**CORS Issues:**
- Ensure backend CORS_ORIGIN matches your frontend URL
- Check backend environment: `CORS_ORIGIN=https://your-frontend-url.com`

**API Connection Failed:**
- Verify `VITE_API_BASE_URL` is correct
- Check backend is deployed and accessible
- Test backend health endpoint: `GET /health`

**Build Errors:**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node.js version: Requires Node.js 18+

## 📱 Expected Behavior

✅ **After Successful Deployment:**
- Health check shows "Connected" status
- Search functionality works with backend
- API documentation links work
- No CORS errors in browser console

❌ **Common Issues:**
- "Backend server is not running" → Check `VITE_API_BASE_URL`
- CORS errors → Update backend `CORS_ORIGIN` setting
- 404 on API calls → Verify backend deployment URL