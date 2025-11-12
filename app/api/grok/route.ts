import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const prompt = `
Generate one sentence conveying the same meaning in the following languages:

English
Hindi
Hinglish (Hindi written in English script, casual tone)
Urdu
Punjabi
Bengali
Tamil
Telugu
Gujarati
Marathi
Bhojpuri
Kashmiri

Return the result as a single JSON object with each language as a key and the translated sentence as the value. Example format:

{
    "English": "I am Utkarsh.",
  "Hindi": "मैं उत्कर्ष हूँ।",
  "Hinglish": "Main Utkarsh hoon.",
  "Urdu": "میں اوتکرش ہوں۔",
  "Punjabi": "ਮੈਂ ਉਤਕਰਸ਼ ਹਾਂ।",
  "Bengali": "আমি উৎকর্ষ।",
  "Tamil": "நான் உத்கர்ஷ்.",
  "Telugu": "నేను ఉత్కర్ష్‌ని.",
  "Gujarati": "હું ઉત્કર્ષ છું.",
  "Marathi": "मी उत्कर्ष आहे.",
  "Bhojpuri": "हम उत्कर्ष बानी.",
  "Kashmiri": "بے اوتکرش چھس۔"
}

All translations must:
- Convey the same meaning
- Be grammatically correct
- Sound natural and conversational in each language
- DOnt write anything outside the Object
`;

export async function POST(req: NextRequest) {
  revalidatePath("/");
  try {
    const { sentence } = await req.json();
    console.log(sentence);

    const messages: any[] = [
      {
        role: "system",
        content: prompt,
      },
    ];

    const userSentence = {
      role: "user",
      content: sentence,
    };

    messages.push(userSentence);

    const response = await groq.chat.completions.create({
      messages,
      model: "openai/gpt-oss-20b",
    });

    const result = response.choices[0]?.message?.content;
    // console.log(result);

    return NextResponse.json(
      {
        message: "Successfully generated the sentence",
        data: result,
        status: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "Internal Server error", status: false },
      { status: 500 }
    );
  }
}
