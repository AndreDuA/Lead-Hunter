export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { phone } = req.query;
  if (!phone) return res.status(400).json({ error: 'Telefone obrigatório' });

  // Limpa o número
  const clean = phone.replace(/\D/g, '');
  
  // Lógica de classificação brasileira
  // Celular: 11 dígitos com DDD + 9 na frente (ex: 91999999999)
  // Fixo: 10 dígitos com DDD (ex: 9133334444) ou começa com 0800, 3, 4
  
  let tipo = 'desconhecido';
  let isCelular = false;
  let numLocal = clean;
  
  // Remove 55 do início se houver
  if (clean.startsWith('55') && clean.length > 11) {
    numLocal = clean.slice(2);
  }
  
  if (numLocal.length === 11) {
    // DDD (2 dígitos) + 9 + 8 dígitos = celular
    const ninthDigit = numLocal[2];
    if (ninthDigit === '9') {
      tipo = 'celular';
      isCelular = true;
    } else {
      tipo = 'fixo';
    }
  } else if (numLocal.length === 10) {
    tipo = 'fixo';
  } else if (numLocal.length === 8 || numLocal.length === 9) {
    // Sem DDD — não podemos saber
    tipo = 'inconclusivo';
    isCelular = numLocal.startsWith('9');
  }

  // Números especiais
  if (clean.startsWith('0800') || clean.startsWith('4003') || clean.startsWith('4004')) {
    tipo = 'fixo_especial';
    isCelular = false;
  }

  return res.status(200).json({
    phone: clean,
    tipo,
    isCelular,
    hasWhatsApp: isCelular, // celular brasileiro = tem WhatsApp com alta probabilidade
    formatted: numLocal.length >= 10 ? `(${numLocal.slice(0,2)}) ${numLocal.slice(2)}` : clean
  });
}
