# 🚀 NAMASTE-ICD11 Quick Start Guide

## 📍 How to Run the Application

### Option 1: Easy Start (Recommended)
1. **Double-click** `start.bat` in the project folder
2. Wait for both servers to start (15-20 seconds)
3. **Open browser** to: http://localhost:5173

### Option 2: Manual Start
1. **Terminal 1** (Backend):
   ```bash
   cd backend
   node server.js
   ```

2. **Terminal 2** (Frontend):
   ```bash
   cd frontend
   npm run dev
   ```

## 🎯 Demo Instructions

### 1. **First Time Use**
- You'll see a **Welcome Guide** with feature overview
- Click **"Start Interactive Demo"** to begin

### 2. **Search Examples**
Try these sample searches:
- `vata dosha` - Traditional Ayurveda term
- `pitta vitiation` - Heat-related disorder
- `fever` - Common symptom
- `cough` - Respiratory condition
- `amavata` - Ayurvedic arthritis

### 3. **View Results**
- See **confidence scores** (AI accuracy)
- View **dual coding**: NAMASTE + ICD-11
- **Select multiple** conditions
- **Save encounters** as FHIR bundles

### 4. **Explore Features**
- **Analytics Tab**: Real-time usage statistics
- **FHIR Docs Tab**: Complete API documentation
- **Mobile responsive** design

## 🔧 Troubleshooting

### Backend Issues
- ❌ **"Backend Offline"** → Start `node server.js` in backend folder
- ❌ **Port 3000 busy** → Close other applications using port 3000
- ✅ **"Backend Connected"** → Green dot in header

### Frontend Issues
- ❌ **Port 5173 busy** → Use different port with `npm run dev -- --port 5174`
- ❌ **Blank page** → Check browser console for errors
- ✅ **App loads** → Should show welcome screen

### Search Issues
- **No results** → Try simpler terms like "fever" or "cough"
- **Connection error** → Check backend server is running
- **Demo mode** → App works offline with sample data

## 🎨 UI Features

### Visual Indicators
- 🟢 **Green dot** = Backend connected
- 🔴 **Red dot** = Backend offline
- 🟡 **Yellow pulse** = Connecting...

### Interactive Elements
- **Quick search tags** → Click to search instantly
- **Confidence badges** → Color-coded accuracy scores
- **Floating help button** → Bottom-right corner
- **Mobile menu** → Hamburger icon on small screens

### Color Coding
- 🟢 **Green badges** = High confidence (90%+)
- 🟡 **Yellow badges** = Medium confidence (70-90%)
- 🔴 **Red badges** = Low confidence (<70%)

## 📱 Mobile Experience
- Fully responsive design
- Touch-friendly buttons
- Swipe navigation
- Optimized for tablets

## 🏆 Hackathon Demo Points

### Technical Excellence
- ✅ **Full FHIR R4 compliance**
- ✅ **AI-powered confidence scoring**
- ✅ **Real-time analytics**
- ✅ **OAuth security mock**
- ✅ **Complete audit trails**

### Innovation
- ✅ **First NAMASTE-ICD integration**
- ✅ **Semantic search algorithms**
- ✅ **Dual coding system**
- ✅ **Interactive visualizations**

### User Experience
- ✅ **Intuitive interface**
- ✅ **Guided onboarding**
- ✅ **Error handling**
- ✅ **Performance optimization**

---

## 🎉 Ready to Impress!

Your **NAMASTE-ICD11 Integration Service** is now ready to showcase:

1. 🔍 **Smart Search** with AI-powered matching
2. 🌐 **FHIR Compliance** with complete R4 standard
3. 📊 **Live Analytics** for healthcare insights
4. 🎨 **Beautiful UI** that anyone can use
5. 🚀 **Production Ready** architecture

**Good luck with your hackathon presentation!** 🏆