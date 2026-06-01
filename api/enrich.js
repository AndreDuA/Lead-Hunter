export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { place_id, key } = req.query;
  if (!place_id || !key) return res.status(400).json({ error: 'Parâmetros obrigatórios' });

  try {
    // Busca detalhes completos incluindo website para enriquecimento posterior
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place_id}&fields=formatted_phone_number,international_phone_number,formatted_address,website,name,types,opening_hours&key=${key}`;
    const response = await fetch(url);
    const data = await response.json();
    const r = data.result || {};

    // Extrai e classifica o telefone
    const rawPhone = r.formatted_phone_number || r.international_phone_number || '';
    const clean = rawPhone.replace(/\D/g, '').replace(/^55/, '');
    
    let tipo = 'desconhecido';
    let isCelular = false;
    
    if (clean.length === 11 && clean[2] === '9') {
      tipo = 'celular'; isCelular = true;
    } else if (clean.length === 10 || (clean.length === 11 && clean[2] !== '9')) {
      tipo = 'fixo';
    }

    return res.status(200).json({
      place_id,
      nome: r.name || '',
      endereco: r.formatted_address || '',
      telefone_raw: rawPhone,
      telefone_clean: clean,
      tipo_telefone: tipo,
      is_celular: isCelular,
      website: r.website || '',
      tipos_negocio: r.types || [],
      aberto_agora: r.opening_hours?.open_now ?? null
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
