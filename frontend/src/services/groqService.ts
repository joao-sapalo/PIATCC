import { BrainstormResult, OutlineSection } from '../types';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const API_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function callGroq(prompt: string, jsonMode = false) {
  if (!GROQ_API_KEY) {
    console.warn("Groq API Key não encontrada no .env.local");
    throw new Error("API Key não configurada.");
  }

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: `Você é Isabel, uma assistente acadêmica especializada em TCC e normas ABNT/APA. 
          Sua missão é guiar estudantes de forma profissional, ética e precisa.
          ${jsonMode ? 'Responda EXCLUSIVAMENTE em formato JSON puro.' : ''}`
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      response_format: jsonMode ? { type: 'json_object' } : undefined,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Erro na chamada à Groq');
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function brainstormTopics(area: string, interests: string): Promise<BrainstormResult[]> {
  const prompt = `Gere 3 temas inovadores e viáveis para um TCC na área de "${area}" com foco em "${interests}".
  Para cada tema, forneça:
  1. O título do tema.
  2. Uma justificativa da relevância acadêmica.
  3. O problema central de pesquisa.
  
  Responda no formato JSON:
  {
    "topics": [
      { "topic": "...", "justification": "...", "problem": "..." },
      ...
    ]
  }`;

  const res = await callGroq(prompt, true);
  const parsed = JSON.parse(res);
  return parsed.topics;
}

export async function generateOutline(title: string, area: string): Promise<OutlineSection[]> {
  const prompt = `Crie um sumário estruturado para um TCC com o tema: "${title}" na área de "${area}".
  O sumário deve seguir rigorosamente as normas ABNT, incluindo elementos pré-textuais (sugeridos), textuais (Introdução, Referencial, Metodologia, etc) e pós-textuais (Referências).
  
  Para cada seção, forneça o título e uma breve descrição do que deve ser escrito.
  
  Responda no formato JSON:
  {
    "outline": [
      { "title": "...", "description": "..." },
      ...
    ]
  }`;

  const res = await callGroq(prompt, true);
  const parsed = JSON.parse(res);
  return parsed.outline;
}

export async function polishText(text: string, context?: { title: string, area: string }): Promise<string> {
  const contextMsg = context ? `Considere que este texto faz parte de um TCC com o tema "${context.title}" na área de "${context.area}".` : '';
  const prompt = `Refine o seguinte rascunho acadêmico, melhorando a coesão, coerência e adequando-o à norma culta e linguagem científica (padrão ABNT). 
  ${contextMsg}
  
  TEXTO PARA REFINAR:
  "${text}"`;

  return await callGroq(prompt);
}

export async function formatCitation(source: string): Promise<string> {
  const prompt = `Formate a seguinte referência bibliográfica nos padrões ABNT (NBR 6023) e APA. 
  Identifique os campos (autor, título, ano, etc.) a partir da informação bruta fornecida.
  
  FONTE: "${source}"
  
  Retorne as duas versões claramente identificadas.`;

  return await callGroq(prompt);
}
