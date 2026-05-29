'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { saveToHistory, getHistory } from '../lib/storage';
import { speakText, stopSpeech, startVoiceInput, buildDiagnosisText } from '../lib/speech';
import { generatePDF } from '../lib/pdf';

// ─── Data ──────────────────────────────────────────────────────
const ANIMALS = [
  { id: 'cow', emoji: '🐄', hindi: 'गाय', english: 'Cow' },
  { id: 'buffalo', emoji: '🐃', hindi: 'भैंस', english: 'Buffalo' },
  { id: 'goat', emoji: '🐐', hindi: 'बकरी', english: 'Goat' },
  { id: 'horse', emoji: '🐎', hindi: 'घोड़ा', english: 'Horse' },
  { id: 'dog', emoji: '🐕', hindi: 'कुत्ता', english: 'Dog' },
  { id: 'cat', emoji: '🐈', hindi: 'बिल्ली', english: 'Cat' },
  { id: 'hen', emoji: '🐔', hindi: 'मुर्गी', english: 'Hen' },
  { id: 'pig', emoji: '🐷', hindi: 'सूअर', english: 'Pig' },
  { id: 'sheep', emoji: '🐑', hindi: 'भेड़', english: 'Sheep' },
  { id: 'other', emoji: '🐾', hindi: 'अन्य', english: 'Other' },
];

const AGES = [
  { id: 'baby', label: 'बच्चा', sub: '0-1 साल', emoji: '🍼' },
  { id: 'young', label: 'जवान', sub: '1-7 साल', emoji: '💪' },
  { id: 'old', label: 'बूढ़ा', sub: '7+ साल', emoji: '🧓' },
];

const GENDERS = [
  { id: 'male', label: 'नर ♂', emoji: '' },
  { id: 'female', label: 'मादा ♀', emoji: '' },
];

const SYMPTOM_CHIPS = [
  'बुखार', 'दस्त', 'खांसी', 'घाव', 'सूजन',
  'भूख न लगना', 'कमज़ोरी', 'उल्टी', 'लंगड़ाना', 'आँख से पानी',
];

const HELPLINES = [
  { state: 'राष्ट्रीय (ICAR)', number: '1800-180-1551', type: 'free' },
  { state: 'उत्तर प्रदेश', number: '1800-180-5141', type: 'free' },
  { state: 'बिहार', number: '0612-2230047', type: 'paid' },
  { state: 'राजस्थान', number: '1800-180-6030', type: 'free' },
  { state: 'मध्यप्रदेश', number: '1800-233-4002', type: 'free' },
  { state: 'महाराष्ट्र', number: '1800-233-0418', type: 'free' },
  { state: 'पंजाब', number: '1800-180-2021', type: 'free' },
  { state: 'हरियाणा', number: '1800-180-6007', type: 'free' },
  { state: 'गुजरात', number: '1800-233-0110', type: 'free' },
  { state: 'पश्चिम बंगाल', number: '1800-345-2050', type: 'free' },
];

// ─── Skeleton Loader ────────────────────────────────────────────
function SkeletonLoader() {
  return (
    <div className="slide-up space-y-4 p-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="skeleton w-12 h-12 rounded-full" />
        <div className="flex-1">
          <div className="skeleton h-5 rounded mb-2" />
          <div className="skeleton h-4 w-2/3 rounded" />
        </div>
      </div>
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="card">
          <div className="skeleton h-5 w-1/2 rounded mb-3" />
          <div className="skeleton h-4 rounded mb-2" />
          <div className="skeleton h-4 w-3/4 rounded mb-2" />
          <div className="skeleton h-4 w-5/6 rounded" />
        </div>
      ))}
    </div>
  );
}

// ─── Emergency Modal ────────────────────────────────────────────
function EmergencyModal({ onClose }) {
  useEffect(() => {
    const text = 'आपातकालीन पशु चिकित्सा हेल्पलाइन नंबर। ICAR राष्ट्रीय हेल्पलाइन: 1800-180-1551, यह नंबर बिल्कुल मुफ़्त है।';
    speakText(text);
    return () => stopSpeech();
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-xl font-bold text-red-700">🚨 आपातकालीन हेल्पलाइन</h2>
          <button onClick={onClose} className="text-3xl text-gray-400 leading-none">×</button>
        </div>
        <div className="bg-red-50 rounded-xl p-4 mb-5 border border-red-200">
          <p className="font-semibold text-red-800">🐾 पशु की हालत गंभीर हो तो तुरंत फोन करें!</p>
        </div>
        <div className="space-y-3">
          {HELPLINES.map((h, i) => (
            <div key={i} className="flex items-center justify-between bg-white rounded-xl p-4 border border-gray-200">
              <div>
                <p className="font-semibold text-gray-800">{h.state}</p>
                <p className="text-green-700 font-bold text-lg">{h.number}</p>
                {h.type === 'free' && <span className="text-xs text-green-600">✅ मुफ़्त कॉल</span>}
              </div>
              <a
                href={`tel:${h.number}`}
                className="btn-touch btn-primary px-5 text-white font-bold rounded-xl"
                style={{ minHeight: 48, fontSize: 16 }}
              >
                📞 कॉल
              </a>
            </div>
          ))}
        </div>
        <button
          onClick={() => speakText(HELPLINES.map(h => `${h.state}: ${h.number}`).join('. '))}
          className="btn-touch btn-golden w-full mt-5 rounded-xl text-white font-bold gap-2"
        >
          🔊 सभी नंबर सुनें
        </button>
        <button onClick={onClose} className="btn-touch w-full mt-3 rounded-xl border-2 border-gray-300 font-semibold" style={{ minHeight: 48 }}>
          बंद करें
        </button>
      </div>
    </div>
  );
}

// ─── Diagnosis Result ───────────────────────────────────────────
function DiagnosisResult({ diagnosis, animalType, animalAge, animalGender, onNew, onSave }) {
  const [speaking, setSpeaking] = useState(false);

  const sections = [
    { key: 'disease', title: 'संभावित बीमारी', icon: '🔍', className: 'section-disease', isList: false },
    { key: 'immediate', title: 'तुरंत करें', icon: '⚡', className: 'section-immediate', isList: true },
    { key: 'medicine', title: 'दवाई', icon: '💊', className: 'section-medicine', isList: true },
    { key: 'warning', title: '⚠️ डॉक्टर को कब दिखाएं', icon: '🚨', className: 'section-warning', isList: true },
    { key: 'avoid', title: 'परहेज़', icon: '🚫', className: 'section-avoid', isList: true },
    { key: 'care', title: 'देखभाल के टिप्स', icon: '💚', className: 'section-care', isList: true },
  ];

  const speakSection = (key) => {
    const s = sections.find(x => x.key === key);
    const data = diagnosis[key];
    const text = `${s.title}। ` + (Array.isArray(data) ? data.join('. ') : data);
    speakText(text);
  };

  const speakAll = () => {
    setSpeaking(true);
    const fullText = buildDiagnosisText(diagnosis, animalType, animalAge);
    speakText(fullText, () => setSpeaking(false));
  };

  const handleShare = () => {
    const text = buildDiagnosisText(diagnosis, animalType, animalAge);
    if (navigator.share) {
      navigator.share({ title: 'पशु चिकित्सक AI रिपोर्ट', text }).catch(() => {});
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard?.writeText(text).then(() => alert('रिपोर्ट copy हो गई!'));
    }
  };

  const handlePDF = async () => {
    try {
      await generatePDF(diagnosis, animalType, animalAge, animalGender);
    } catch (e) {
      alert('PDF बनाने में समस्या आई।');
    }
  };

  return (
    <div className="slide-up page-content">
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1b4332, #2d6a4f)' }} className="p-5 text-white">
        <p className="text-sm opacity-80 mb-1">निदान रिपोर्ट</p>
        <h2 className="text-2xl font-bold">{animalType} का इलाज</h2>
        <p className="text-sm opacity-70 mt-1">{animalAge} • {animalGender}</p>
      </div>

      {/* Auto-read notice */}
      <div className="bg-green-50 border-b border-green-200 px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">🔊</span>
        <div>
          <p className="font-semibold text-green-800 text-sm">रिपोर्ट पढ़ी जा रही है...</p>
          <p className="text-green-600 text-xs">ध्यान से सुनें</p>
        </div>
        <button onClick={speakAll} className="ml-auto read-aloud-btn">
          {speaking ? '⏸️ रोकें' : '▶️ सुनें'}
        </button>
      </div>

      <div className="p-4 space-y-3">
        {sections.map(sec => {
          const data = diagnosis[sec.key];
          if (!data || (Array.isArray(data) && data.length === 0)) return null;
          return (
            <div key={sec.key} className={`diagnosis-section ${sec.className} bounce-in`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <span>{sec.icon}</span>
                  <span>{sec.title}</span>
                </h3>
                <button className="read-aloud-btn" onClick={() => speakSection(sec.key)}>
                  🔊 सुनें
                </button>
              </div>
              {sec.isList ? (
                <ul className="space-y-2">
                  {(Array.isArray(data) ? data : [data]).map((item, i) => (
                    <li key={i} className="flex gap-2 items-start">
                      <span className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${sec.key === 'warning' ? 'bg-red-500' : 'bg-green-600'}`}>{i + 1}</span>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-700 leading-relaxed">{data}</p>
              )}
            </div>
          );
        })}

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button onClick={handlePDF} className="btn-touch btn-soil rounded-xl text-white font-bold gap-2 flex flex-col" style={{ minHeight: 64 }}>
            <span>📄</span><span className="text-sm">PDF सेव करें</span>
          </button>
          <button onClick={handleShare} className="btn-touch rounded-xl font-bold gap-2 flex flex-col" style={{ minHeight: 64, background: '#25d366', color: 'white' }}>
            <span>📲</span><span className="text-sm">WhatsApp शेयर</span>
          </button>
        </div>

        <button
          onClick={onNew}
          className="btn-touch btn-primary w-full rounded-xl text-white font-bold text-lg gap-2 mt-2"
        >
          🔄 नया सवाल पूछें
        </button>

        {/* Disclaimer */}
        <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 mt-2">
          <p className="text-sm text-amber-800">
            ⚠️ <strong>ध्यान दें:</strong> यह AI की सलाह है। गंभीर बीमारी में हमेशा असली पशु चिकित्सक से मिलें।
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── History Tab ────────────────────────────────────────────────
function HistoryTab() {
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center">
        <span className="text-6xl mb-4">📋</span>
        <h3 className="text-xl font-bold text-gray-600 mb-2">कोई पुराना इलाज नहीं</h3>
        <p className="text-gray-500">जब आप पहली बार इलाज करेंगे, वो यहाँ दिखेगा।</p>
      </div>
    );
  }

  if (selected) {
    return (
      <div className="page-content">
        <div className="p-4">
          <button onClick={() => setSelected(null)} className="btn-touch btn-primary rounded-xl px-5 mb-4 text-white font-semibold gap-2">
            ← वापस जाएं
          </button>
          <DiagnosisResult
            diagnosis={selected.diagnosis}
            animalType={selected.animalType}
            animalAge={selected.animalAge}
            animalGender={selected.animalGender}
            onNew={() => setSelected(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page-content p-4">
      <h2 className="text-2xl font-bold text-green-800 mb-4">📋 पुराने इलाज</h2>
      <div className="space-y-3">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelected(item)}
            className="w-full text-left card hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">{ANIMALS.find(a => a.hindi === item.animalType || a.english === item.animalType)?.emoji || '🐾'}</span>
              <div className="flex-1">
                <p className="font-bold text-gray-800">{item.animalType} — {item.animalAge}</p>
                <p className="text-sm text-gray-500">{item.timestamp}</p>
                {item.diagnosis?.disease && (
                  <p className="text-sm text-green-700 mt-1 line-clamp-1">{item.diagnosis.disease.substring(0, 60)}...</p>
                )}
              </div>
              <span className="text-gray-400 text-xl">›</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────
export default function Home() {
  const [step, setStep] = useState('home'); // home | animal | details | symptoms | loading | result
  const [activeTab, setActiveTab] = useState('home');
  const [showEmergency, setShowEmergency] = useState(false);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  // Form state
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [selectedAge, setSelectedAge] = useState(null);
  const [selectedGender, setSelectedGender] = useState(null);
  const [symptomText, setSymptomText] = useState('');
  const [selectedChips, setSelectedChips] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [photoData, setPhotoData] = useState([]);

  // Results
  const [diagnosis, setDiagnosis] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Voice
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState('');
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  // Load voices
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => setVoicesLoaded(true);
    }
  }, []);

  const resetAll = () => {
    setSelectedAnimal(null);
    setSelectedAge(null);
    setSelectedGender(null);
    setSymptomText('');
    setSelectedChips([]);
    setPhotos([]);
    setPhotoData([]);
    setDiagnosis(null);
    setErrorMsg('');
    setListening(false);
    stopSpeech();
    setStep('home');
    setActiveTab('home');
  };

  const toggleChip = (chip) => {
    setSelectedChips(prev =>
      prev.includes(chip) ? prev.filter(c => c !== chip) : [...prev, chip]
    );
  };

  const handleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    setMicError('');
    recognitionRef.current = startVoiceInput(
      (text, isFinal) => {
        setSymptomText(text);
        if (isFinal) setListening(false);
      },
      (err) => {
        setMicError(err);
        setListening(false);
      },
      () => setListening(true)
    );
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 2);
    setPhotos(files.map(f => URL.createObjectURL(f)));
    // Convert to base64
    files.forEach((file, i) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const base64 = ev.target.result.split(',')[1];
        setPhotoData(prev => {
          const updated = [...prev];
          updated[i] = { data: base64, mime: file.type };
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async () => {
    if (!selectedAnimal || !selectedAge || !selectedGender || !symptomText.trim()) {
      setErrorMsg('कृपया सभी जानकारी भरें और लक्षण बताएं।');
      return;
    }
    setErrorMsg('');
    setStep('loading');
    stopSpeech();

    const payload = {
      animalType: `${selectedAnimal.emoji} ${selectedAnimal.hindi}`,
      animalAge: selectedAge.label,
      animalGender: selectedGender.label,
      symptoms: symptomText,
      symptomChips: selectedChips,
      imageBase64: photoData[0]?.data || null,
      imageMimeType: photoData[0]?.mime || null,
    };

    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setErrorMsg(data.message || 'कुछ गड़बड़ हो गई। फिर कोशिश करें।');
        setStep('symptoms');
        return;
      }

      setDiagnosis(data.diagnosis);

      // Save to history
      saveToHistory({
        animalType: payload.animalType,
        animalAge: payload.animalAge,
        animalGender: payload.animalGender,
        symptoms: payload.symptoms,
        diagnosis: data.diagnosis,
      });

      setStep('result');
      setActiveTab('home');

      // Auto-read the result
      setTimeout(() => {
        const fullText = buildDiagnosisText(data.diagnosis, payload.animalType, payload.animalAge);
        speakText(fullText);
      }, 800);
    } catch (e) {
      setErrorMsg('इंटरनेट की समस्या है। कनेक्शन जांचें और फिर कोशिश करें।');
      setStep('symptoms');
    }
  };

  const currentStepNum = { home: 0, animal: 1, details: 2, symptoms: 3, loading: 4, result: 4 }[step] || 0;

  // ── Render ──
  const renderContent = () => {
    if (activeTab === 'history') return <HistoryTab />;

    // Home/Welcome
    if (step === 'home') return (
      <div className="slide-up flex flex-col items-center justify-center min-h-[80vh] p-6 text-center page-content">
        <div className="mb-4" style={{ fontSize: 80 }}>🐄</div>
        <h1 className="text-3xl font-extrabold text-green-800 mb-2">पशु चिकित्सक AI</h1>
        <p className="text-lg text-gray-600 mb-2">आपके पशु का मुफ़्त इलाज</p>
        <div className="flex gap-3 text-4xl mb-8">🐃 🐐 🐕 🐔 🐎</div>
        <div className="bg-green-50 rounded-2xl p-5 mb-8 text-left border border-green-200 w-full max-w-sm">
          <p className="font-semibold text-green-800 mb-3">✅ यह सेवा बिल्कुल मुफ़्त है</p>
          <ul className="space-y-2 text-gray-700">
            <li>🎙️ बोलकर या टाइप करके बताएं</li>
            <li>🏡 घर बैठे इलाज की सलाह पाएं</li>
            <li>🌿 देसी उपाय और दवाई बताएं</li>
            <li>📞 डॉक्टर के नंबर मिलेंगे</li>
          </ul>
        </div>
        <button
          className="btn-touch btn-golden w-full max-w-sm rounded-2xl text-white text-xl font-bold gap-3"
          style={{ minHeight: 64 }}
          onClick={() => setStep('animal')}
        >
          🩺 इलाज शुरू करें
        </button>
        <p className="text-sm text-gray-400 mt-4">No login required • कोई registration नहीं</p>
      </div>
    );

    // Animal selection
    if (step === 'animal') return (
      <div className="slide-up page-content p-4">
        <h2 className="text-2xl font-bold text-green-800 mb-1">कौन सा पशु है?</h2>
        <p className="text-gray-500 mb-4">पशु चुनें 👇</p>
        <div className="grid grid-cols-3 gap-3 mb-6">
          {ANIMALS.map(a => (
            <button
              key={a.id}
              className={`animal-card ${selectedAnimal?.id === a.id ? 'selected' : ''}`}
              onClick={() => setSelectedAnimal(a)}
            >
              <span style={{ fontSize: 36 }}>{a.emoji}</span>
              <span className="font-bold text-gray-800">{a.hindi}</span>
              <span className="text-xs text-gray-400">{a.english}</span>
            </button>
          ))}
        </div>
        {selectedAnimal && (
          <button
            className="btn-touch btn-primary w-full rounded-2xl text-white text-xl font-bold gap-2"
            style={{ minHeight: 60 }}
            onClick={() => setStep('details')}
          >
            {selectedAnimal.emoji} {selectedAnimal.hindi} — आगे बढ़ें →
          </button>
        )}
      </div>
    );

    // Age & Gender
    if (step === 'details') return (
      <div className="slide-up page-content p-4">
        <button onClick={() => setStep('animal')} className="text-green-700 font-semibold mb-4 flex items-center gap-1">← वापस</button>
        <h2 className="text-2xl font-bold text-green-800 mb-1">पशु की जानकारी</h2>
        <p className="text-gray-500 mb-5">{selectedAnimal?.emoji} {selectedAnimal?.hindi} की उम्र और लिंग</p>

        <div className="mb-6">
          <h3 className="font-bold text-lg text-gray-700 mb-3">उम्र / Age</h3>
          <div className="grid grid-cols-3 gap-3">
            {AGES.map(a => (
              <button
                key={a.id}
                onClick={() => setSelectedAge(a)}
                className={`animal-card ${selectedAge?.id === a.id ? 'selected' : ''}`}
                style={{ minHeight: 90 }}
              >
                <span className="text-3xl">{a.emoji}</span>
                <span className="font-bold text-gray-800">{a.label}</span>
                <span className="text-xs text-gray-500">{a.sub}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="font-bold text-lg text-gray-700 mb-3">लिंग / Gender</h3>
          <div className="grid grid-cols-2 gap-3">
            {GENDERS.map(g => (
              <button
                key={g.id}
                onClick={() => setSelectedGender(g)}
                className={`animal-card ${selectedGender?.id === g.id ? 'selected' : ''}`}
                style={{ minHeight: 70 }}
              >
                <span className="font-bold text-xl text-gray-800">{g.label}</span>
              </button>
            ))}
          </div>
        </div>

        {selectedAge && selectedGender && (
          <button
            className="btn-touch btn-primary w-full rounded-2xl text-white text-xl font-bold gap-2"
            style={{ minHeight: 60 }}
            onClick={() => setStep('symptoms')}
          >
            लक्षण बताएं →
          </button>
        )}
      </div>
    );

    // Symptoms
    if (step === 'symptoms') return (
      <div className="slide-up page-content p-4">
        <button onClick={() => setStep('details')} className="text-green-700 font-semibold mb-4 flex items-center gap-1">← वापस</button>
        <h2 className="text-2xl font-bold text-green-800 mb-1">क्या तकलीफ है?</h2>
        <p className="text-gray-500 mb-5">बोलकर या लिखकर बताएं</p>

        {/* Mic button */}
        <div className="flex flex-col items-center mb-5 py-2">
          <button
            className={`mic-btn ${listening ? 'listening' : ''}`}
            onClick={handleMic}
          >
            {listening ? '⏹️' : '🎙️'}
          </button>
          <p className="mt-3 font-semibold text-gray-700">
            {listening ? '🔴 बोलिए...' : 'माइक दबाकर बोलें'}
          </p>
          {micError && <p className="text-red-600 text-sm mt-2 text-center">{micError}</p>}
        </div>

        {/* Text area */}
        <div className="relative mb-5">
          <textarea
            value={symptomText}
            onChange={e => setSymptomText(e.target.value)}
            placeholder="यहाँ लिखें जैसे: गाय 3 दिन से खाना नहीं खा रही, बहुत सुस्त है..."
            className="w-full border-2 border-gray-200 rounded-xl p-4 resize-none focus:border-green-500 focus:outline-none bg-white"
            rows={4}
            style={{ fontSize: 18 }}
          />
          {symptomText && (
            <button
              onClick={() => setSymptomText('')}
              className="absolute top-3 right-3 text-gray-400 text-xl"
            >×</button>
          )}
        </div>

        {/* Symptom chips */}
        <div className="mb-5">
          <p className="font-semibold text-gray-700 mb-3">आम लक्षण चुनें (optional):</p>
          <div className="flex flex-wrap gap-2">
            {SYMPTOM_CHIPS.map(chip => (
              <button
                key={chip}
                className={`chip ${selectedChips.includes(chip) ? 'active' : ''}`}
                onClick={() => toggleChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Photo upload */}
        <div className="mb-5">
          <p className="font-semibold text-gray-700 mb-3">📸 फोटो लगाएं (optional):</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handlePhotoUpload}
          />
          {photos.length === 0 ? (
            <button
              className="photo-upload w-full"
              onClick={() => fileInputRef.current?.click()}
              style={{ minHeight: 80 }}
            >
              <span className="text-3xl">📷</span>
              <p className="font-semibold text-gray-600 mt-2">पशु या घाव की फोटो लें</p>
              <p className="text-sm text-gray-400">Camera या Gallery से</p>
            </button>
          ) : (
            <div className="flex gap-3 flex-wrap">
              {photos.map((p, i) => (
                <div key={i} className="relative">
                  <img src={p} className="w-24 h-24 object-cover rounded-xl border-2 border-green-300" alt="pashु" />
                  <button
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                    onClick={() => { setPhotos([]); setPhotoData([]); }}
                  >×</button>
                </div>
              ))}
              <button className="photo-upload w-24 h-24 rounded-xl" onClick={() => fileInputRef.current?.click()}>
                <span className="text-2xl">+</span>
              </button>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
            <p className="text-red-700 font-semibold">❌ {errorMsg}</p>
          </div>
        )}

        <button
          className="btn-touch btn-golden w-full rounded-2xl text-white text-xl font-bold gap-2"
          style={{ minHeight: 64 }}
          onClick={handleSubmit}
          disabled={!symptomText.trim()}
        >
          🩺 इलाज पूछें
        </button>
      </div>
    );

    // Loading
    if (step === 'loading') return (
      <div className="slide-up">
        <div className="text-center py-8 px-4">
          <div className="text-6xl mb-4 animate-bounce">🩺</div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">डॉक्टर देख रहे हैं...</h2>
          <p className="text-gray-500 mb-2">थोड़ा इंतज़ार करें</p>
          <div className="flex justify-center gap-2 mb-6">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-3 h-3 bg-green-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        </div>
        <SkeletonLoader />
      </div>
    );

    // Result
    if (step === 'result' && diagnosis) return (
      <DiagnosisResult
        diagnosis={diagnosis}
        animalType={selectedAnimal ? `${selectedAnimal.emoji} ${selectedAnimal.hindi}` : ''}
        animalAge={selectedAge?.label || ''}
        animalGender={selectedGender?.label || ''}
        onNew={resetAll}
      />
    );

    return null;
  };

  const totalSteps = 4;
  const showSteps = ['animal', 'details', 'symptoms', 'loading', 'result'].includes(step);

  return (
    <div className="max-w-lg mx-auto relative min-h-screen">
      {/* Header */}
      {step !== 'home' && (
        <div className="header-bar">
          <span className="text-2xl">🐄</span>
          <div>
            <h1 className="font-extrabold text-lg leading-tight">पशु चिकित्सक AI</h1>
            <p className="text-xs opacity-70">मुफ़्त पशु इलाज सेवा</p>
          </div>
          {step !== 'result' && step !== 'loading' && (
            <button onClick={resetAll} className="ml-auto text-sm bg-white/20 px-3 py-1 rounded-full">
              🏠 होम
            </button>
          )}
        </div>
      )}

      {/* Step indicator */}
      {showSteps && step !== 'result' && (
        <div className="step-indicator bg-white border-b border-gray-100 pb-3 pt-3">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              className={`step-dot ${i + 1 < currentStepNum ? 'done' : i + 1 === currentStepNum ? 'active' : ''}`}
            />
          ))}
        </div>
      )}

      {/* Main content */}
      <main>
        {renderContent()}
      </main>

      {/* Emergency button - shown always */}
      <button
        className="emergency-btn"
        onClick={() => setShowEmergency(true)}
        style={{ bottom: activeTab === 'home' ? 80 : 80 }}
      >
        🚨 आपातकाल
      </button>

      {/* Bottom Nav */}
      <nav className="bottom-nav">
        <button
          className={activeTab === 'home' ? 'active' : ''}
          onClick={() => { setActiveTab('home'); if (step === 'result') setStep('result'); }}
        >
          <span className="text-xl">🏠</span>
          <span>होम</span>
        </button>
        <button
          className={activeTab === 'history' ? 'active' : ''}
          onClick={() => setActiveTab('history')}
        >
          <span className="text-xl">📋</span>
          <span>पुराने इलाज</span>
        </button>
        <button onClick={resetAll}>
          <span className="text-xl">➕</span>
          <span>नया सवाल</span>
        </button>
        <button onClick={() => setShowEmergency(true)}>
          <span className="text-xl">📞</span>
          <span>हेल्पलाइन</span>
        </button>
      </nav>

      {/* Emergency Modal */}
      {showEmergency && <EmergencyModal onClose={() => setShowEmergency(false)} />}
    </div>
  );
}
