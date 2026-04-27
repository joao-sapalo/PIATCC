export async function brainstormTopics(area: string, interests: string) {
  return [
    { topic: `Integração de ${area} com IA`, problem: 'Falta de estudos práticos na região.', justification: `Para melhorar o uso de ${interests} nas instituições locais.` }
  ];
}

export async function generateOutline(title: string) {
  return [
    { title: 'Introdução', description: 'Contexto e objetivos principais do trabalho', status: 'pending' },
    { title: 'Revisão Bibliográfica', description: 'Citações aos principais autores', status: 'pending' },
    { title: 'Metodologia', description: 'Modelo de investigação', status: 'pending' }
  ];
}

export async function polishText(text: string): Promise<string> {
  return `(Texto refinado mockado):\n\n${text}`;
}

export async function formatCitation(source: string): Promise<string> {
  return `SOBRENOME, N. ${source}. 1. ed. Cidade: Editora Universitária, 2024.`;
}
