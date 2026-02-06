import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey || apiKey === 'your_gemini_api_key_here') {
  console.warn('Gemini API key not configured - using fallback diagnostics');
}

const keywordCategories = {
  plumbing: ['leak', 'pipe', 'drain', 'faucet', 'toilet', 'sink', 'water', 'clog', 'drip', 'flush', 'shower', 'bath'],
  electrical: ['light', 'outlet', 'switch', 'wire', 'power', 'electric', 'circuit', 'breaker', 'socket', 'voltage', 'spark'],
  cleaning: ['clean', 'dirt', 'stain', 'mold', 'dust', 'sanitize', 'wash', 'scrub', 'mess', 'spot'],
  painting: ['paint', 'wall', 'color', 'brush', 'coat', 'peel', 'crack', 'drywall', 'ceiling', 'trim'],
  assembly: ['assemble', 'furniture', 'install', 'mount', 'shelf', 'cabinet', 'desk', 'chair', 'table', 'ikea'],
  repair: ['fix', 'broken', 'repair', 'damage', 'replace', 'door', 'window', 'hinge', 'handle', 'knob']
};

const fallbackDiagnosis = (problemDescription: string) => {
  const lowerDescription = problemDescription.toLowerCase();
  const categoryScores: Record<string, number> = {
    plumbing: 0,
    electrical: 0,
    cleaning: 0,
    painting: 0,
    assembly: 0,
    repair: 0
  };

  for (const [category, keywords] of Object.entries(keywordCategories)) {
    for (const keyword of keywords) {
      if (lowerDescription.includes(keyword)) {
        categoryScores[category]++;
      }
    }
  }

  const bestCategory = Object.entries(categoryScores).reduce((a, b) =>
    b[1] > a[1] ? b : a
  )[0];

  const categoryMap: Record<string, string> = {
    plumbing: 'Plumbing',
    electrical: 'Electrical',
    cleaning: 'Cleaning',
    painting: 'Painting',
    assembly: 'Assembly',
    repair: 'General Repair'
  };

  const complexityKeywords = {
    high: ['major', 'complete', 'entire', 'whole', 'multiple', 'severe', 'urgent', 'emergency'],
    low: ['small', 'minor', 'simple', 'easy', 'quick', 'basic']
  };

  let complexity = 'Medium';
  for (const keyword of complexityKeywords.high) {
    if (lowerDescription.includes(keyword)) {
      complexity = 'High';
      break;
    }
  }
  for (const keyword of complexityKeywords.low) {
    if (lowerDescription.includes(keyword)) {
      complexity = 'Low';
      break;
    }
  }

  const diyKeywords = ['simple', 'easy', 'small', 'minor', 'quick', 'basic'];
  const diyPossible = diyKeywords.some(keyword => lowerDescription.includes(keyword)) && complexity === 'Low';

  const diagnoses: Record<string, string> = {
    plumbing: 'Based on your description, this appears to be a plumbing issue. I recommend contacting a licensed plumber to inspect and resolve the problem safely.',
    electrical: 'This looks like an electrical problem. For safety reasons, I strongly recommend hiring a certified electrician to handle this issue.',
    cleaning: 'This appears to be a cleaning or maintenance task. A professional cleaning service can help restore your space to pristine condition.',
    painting: 'This seems to be a painting or wall-related issue. A professional painter can provide quality results and proper surface preparation.',
    assembly: 'This looks like an assembly or installation task. A handyman with assembly experience can efficiently complete this job.',
    repair: 'This appears to require general repair work. A skilled handyman should be able to diagnose and fix this issue.'
  };

  return {
    diagnosis: diagnoses[bestCategory],
    recommendedCategory: categoryMap[bestCategory],
    estimatedComplexity: complexity,
    diyPossible: diyPossible
  };
};

export const diagnoseProblem = async (problemDescription: string) => {
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return fallbackDiagnosis(problemDescription);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `Diagnose the following home maintenance problem and suggest the best type of handyman service (Plumbing, Electrical, Cleaning, Painting, Assembly, General Repair).

    Respond in JSON format with the following structure:
    {
      "diagnosis": "detailed diagnosis",
      "recommendedCategory": "service category",
      "estimatedComplexity": "Low, Medium, or High",
      "diyPossible": true or false
    }

    Problem: ${problemDescription}`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return JSON.parse(text);
  } catch (error) {
    console.warn('Gemini API failed, using fallback:', error);
    return fallbackDiagnosis(problemDescription);
  }
};

export const generateFixVisualization = async (prompt: string): Promise<string | null> => {
  return null;
};
