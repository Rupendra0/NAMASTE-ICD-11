# 🚀 NAMASTE-ICD11 Deployment Guide

## 📋 Quick Deployment Checklist

### ✅ **Environment Variables Required**

For **Render.com**, **Railway**, or **Vercel** deployment, set these environment variables:

```bash
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://your-frontend-domain.com
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/namaste-icd11?retryWrites=true&w=majority
JWT_SECRET=your-super-secure-jwt-secret-here
JWT_EXPIRE=24h
ICD_API_BASE_URL=https://id.who.int/icd
ICD_CLIENT_ID=326f6656-dc2e-49e9-9a14-5a0e0596e089_f0b9b518-e3eb-49ca-bbfb-e36703d02642
ICD_CLIENT_SECRET=m26IQNUeXoReaf61unQRPX7x0NoRiNqzA0kzzX/UjCw=
LOG_LEVEL=info
```

---

## 🗄️ **MongoDB Setup (Critical)**

### **Option 1: MongoDB Atlas (Recommended)**
1. **Create Atlas Account**: https://cloud.mongodb.com
2. **Create Cluster**: Free tier is sufficient for testing
3. **Configure Network Access**: 
   - Go to **Network Access** → **Add IP Address**
   - Add `0.0.0.0/0` (Allow access from anywhere) for deployment platforms
4. **Create Database User**:
   - Go to **Database Access** → **Add New Database User**
   - Username: `namaste-admin`
   - Password: Generate secure password
5. **Get Connection String**:
   ```
   mongodb+srv://namaste-admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/namaste-icd11?retryWrites=true&w=majority
   ```

### **Option 2: Railway MongoDB (Alternative)**
```bash
# Railway provides MongoDB addon
# Connection string will be auto-generated
MONGODB_URI=${{Railway.MONGODB_URL}}
```

---

## 🚀 **Platform-Specific Deployment**

### **🔷 Render.com Deployment**
1. **Connect GitHub**: Link your repository
2. **Service Settings**:
   ```
   Name: namaste-icd11-backend
   Environment: Node
   Build Command: npm install
   Start Command: npm start
   ```
3. **Environment Variables**: Add all variables from above
4. **Advanced Settings**: 
   - Node Version: `18.x`
   - Root Directory: `backend`

### **🔶 Railway Deployment**
1. **Connect Repository**: Import from GitHub
2. **Add Variables**: Copy all environment variables
3. **Add MongoDB**: Add MongoDB addon (optional)
4. **Deploy**: Automatic deployment on git push

### **🔸 Vercel Deployment**
Create `vercel.json` in project root:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "backend/server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "backend/server.js"
    }
  ]
}
```

---

## ⚠️ **Common Deployment Issues & Solutions**

### **Issue 1: MongoDB Connection Failed**
```
Error: Could not connect to any servers in your MongoDB Atlas cluster
```
**Solutions**:
- ✅ Add `0.0.0.0/0` to MongoDB Atlas IP whitelist
- ✅ Check connection string format
- ✅ Verify database user permissions

### **Issue 2: Environment Variables Not Loading**
```
[dotenv@17.2.2] injecting env (0) from .env
```
**Solutions**:
- ✅ Set variables in deployment platform dashboard
- ✅ Don't rely on .env file in production
- ✅ Verify variable names match exactly

### **Issue 3: Module Not Found Errors**
```
Error: Cannot find module 'uuid'
```
**Solutions**:
- ✅ Check package.json dependencies
- ✅ Run `npm install` before deployment
- ✅ Clear build cache and redeploy

---

## 🧪 **Testing Deployment**

### **Health Check Endpoints**:
```bash
# Test basic connectivity
curl https://your-app.onrender.com/health

# Test API functionality  
curl https://your-app.onrender.com/api/namaste/search?q=fever
```

### **Expected Response**:
```json
{
  "status": "healthy",
  "timestamp": "2025-10-01T10:00:00.000Z",
  "database": {
    "connected": true
  },
  "uptime": 123.456
}
```

---

## 🔒 **Security Checklist**

- ✅ **JWT Secret**: Use cryptographically secure random string
- ✅ **MongoDB**: Enable authentication and use strong passwords  
- ✅ **CORS**: Configure proper frontend domain
- ✅ **Rate Limiting**: Built-in protection enabled
- ✅ **Environment Variables**: Never commit .env files

---

## 📞 **Support & Troubleshooting**

### **Logs Access**:
- **Render**: View logs in dashboard
- **Railway**: Check deployment logs  
- **Vercel**: Functions → View logs

### **Common Commands**:
```bash
# Redeploy manually
git commit --allow-empty -m "redeploy"
git push origin main

# Check environment variables
echo $NODE_ENV
```

---

## 🎯 **Frontend Deployment (Vercel/Netlify)**

Set these variables for frontend deployment:
```bash
VITE_API_URL=https://your-backend-url.onrender.com
VITE_API_TIMEOUT=30000
```

Build settings:
```bash
# Build Command
npm run build

# Output Directory  
dist

# Node Version
18.x
```

---

**🏆 Ready for Production!** Your NAMASTE-ICD11 service will be accessible globally with 99.9% uptime.