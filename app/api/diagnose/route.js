import { NextResponse } from 'next/server';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MODEL = 'gemini-flash-latest';

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return NextResponse.json(
      { error: 'API_KEY_MISSING', message: 'Gemini API Key नहीं मिली। .env.local फ़ाइल में GEMINI_API_KEY सेट करें।' },
      { status: 500 }
    );
  }

  try {
    const { animalType, animalAge, animalGender, symptoms, symptomChips, imageBase64, imageMimeType } = await request.json();

    const chipList = symptomChips && symptomChips.length > 0 ? `\nचुने हुए लक्षण: ${symptomChips.join(', ')}` : '';

    const systemPrompt = `आप एक अनुभवी भारतीय ग्रामीण पशु चिकित्सक हैं जो 30 साल से गाँव के किसानों के पशुओं का इलाज कर रहे हैं। आपको एक बीमार पशु के बारे में जानकारी दी जा रही है। आपको बहुत सरल हिंदी में जवाब देना है जो एक अनपढ़ किसान भी समझ सके। तकनीकी शब्दों से बचें। जो चीजें गाँव में आसानी से मिलें जैसे नीम, हल्दी, नमक, गुड़, सरसों का तेल आदि उनका उपयोग बताएं।

जवाब नीचे दिए गए JSON format में दें और केवल JSON दें, कोई अन्य text नहीं:
{
  "disease": "संभावित बीमारी का नाम और सरल हिंदी में समझाएं कि यह क्या है (2-3 वाक्य)",
  "immediate": ["तुरंत करें - कदम 1", "तुरंत करें - कदम 2", "तुरंत करें - कदम 3"],
  "medicine": ["दवाई 1 - नाम और खुराक जैसे एक चम्मच सुबह-शाम", "दवाई 2 - नाम और खुराक"],
  "warning": ["खतरे का संकेत 1 - तुरंत डॉक्टर के पास जाएं अगर यह हो", "खतरे का संकेत 2"],
  "avoid": ["परहेज़ 1 - यह न दें/न करें", "परहेज़ 2"],
  "care": ["देखभाल टिप 1", "देखभाल टिप 2", "देखभाल टिप 3"]
}`;

    const userText = `पशु की जानकारी:
पशु: ${animalType}
उम्र: ${animalAge}
लिंग: ${animalGender}
लक्षण: ${symptoms}${chipList}

कृपया इस पशु का निदान करें और इलाज बताएं।`;

    const parts = [{ text: userText }];

    if (imageBase64) {
      parts.push({
        inline_data: {
          mime_type: imageMimeType || 'image/jpeg',
          data: imageBase64,
        },
      });
    }

    const requestBody = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 1500,
      },
    };

    const response = await fetch(
      `${GEMINI_BASE}/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData?.error?.message || 'Gemini API error';
      if (response.status === 400) {
        return NextResponse.json({ error: 'BAD_REQUEST', message: `API Error: ${errorMsg}` }, { status: 400 });
      }
      if (response.status === 429) {
        return NextResponse.json({ error: 'RATE_LIMIT', message: 'बहुत अधिक requests हो गई हैं। कुछ देर बाद फिर कोशिश करें।' }, { status: 429 });
      }
      return NextResponse.json({ error: 'API_ERROR', message: `API से जवाब नहीं मिला: ${errorMsg}` }, { status: response.status });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Parse JSON from response
    let diagnosis;
    try {
      const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      diagnosis = JSON.parse(cleaned);
    } catch {
      // Fallback if JSON parsing fails
      diagnosis = {
        disease: rawText || 'जानकारी उपलब्ध नहीं है।',
        immediate: ['पशु को आराम दें', 'साफ पानी पिलाएं'],
        medicine: ['स्थानीय पशु चिकित्सक से मिलें'],
        warning: ['हालत बिगड़ने पर तुरंत डॉक्टर के पास जाएं'],
        avoid: ['अधिक काम न कराएं'],
        care: ['ध्यान रखें और नज़र रखें'],
      };
    }

    return NextResponse.json({ diagnosis, animalType, animalAge });
  } catch (error) {
    console.error('Diagnose API error:', error);
    return NextResponse.json(
      { error: 'SERVER_ERROR', message: 'सर्वर में कोई समस्या आई। इंटरनेट कनेक्शन जांचें और फिर कोशिश करें।' },
      { status: 500 }
    );
  }
}
