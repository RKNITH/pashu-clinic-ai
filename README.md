# 🐄 पशु चिकित्सक AI

गाँव के पशुओं के लिए मुफ़्त AI इलाज सेवा

---

## 📱 यह ऐप क्या करती है?

यह ऐप गाँव के किसानों को उनके पशुओं की बीमारी का इलाज बताती है:
- 🎙️ बोलकर या लिखकर लक्षण बताएं
- 🩺 AI डॉक्टर तुरंत सलाह देगा
- 🌿 घरेलू उपाय और दवाई बताई जाती है
- 📞 आपातकाल में हेल्पलाइन नंबर मिलते हैं
- 📄 PDF रिपोर्ट डाउनलोड करें
- 📲 WhatsApp पर शेयर करें

---

## ⚙️ Setup कैसे करें

### Step 1: Gemini API Key लें

1. https://aistudio.google.com/app/apikey पर जाएं
2. Google account से login करें
3. "Create API Key" पर click करें
4. API Key copy करें

### Step 2: Project में API Key डालें

प्रोजेक्ट folder में `.env.local` नाम की फ़ाइल बनाएं:

```
GEMINI_API_KEY=यहाँ_अपनी_API_Key_डालें
```

### Step 3: Dependencies install करें

```bash
npm install
```

### Step 4: App चलाएं

```bash
npm run dev
```

Browser में खोलें: http://localhost:3000

---

## 🚀 Vercel पर Deploy करें (Free Hosting)

1. https://vercel.com पर account बनाएं
2. GitHub पर प्रोजेक्ट upload करें
3. Vercel में "New Project" करें और GitHub repo connect करें
4. Environment Variables में `GEMINI_API_KEY` add करें
5. "Deploy" दबाएं — बस हो गया!

---

## 📁 फ़ाइलें

```
pashu-doctor/
├── app/
│   ├── page.js          (मुख्य ऐप)
│   ├── layout.js        (Layout)
│   ├── globals.css      (Styling)
│   └── api/diagnose/    (Gemini API)
├── lib/
│   ├── speech.js        (Voice)
│   ├── pdf.js           (PDF बनाना)
│   └── storage.js       (History)
├── .env.local.example   (API Key example)
├── vercel.json          (Deployment config)
└── package.json
```

---

## ⚠️ ज़रूरी बात

यह AI की सलाह है। गंभीर बीमारी में हमेशा असली पशु चिकित्सक से मिलें।

**ICAR हेल्पलाइन: 1800-180-1551** (मुफ़्त)

---

## 🌟 Features

- ✅ No login required
- ✅ Hindi में पूरी ऐप
- ✅ Voice input (बोलकर बताएं)
- ✅ Photo upload
- ✅ PDF download
- ✅ WhatsApp sharing
- ✅ Last 5 diagnoses history
- ✅ Emergency helpline
- ✅ Offline-friendly
- ✅ Mobile-first design
- ✅ Large touch buttons (56px+)
