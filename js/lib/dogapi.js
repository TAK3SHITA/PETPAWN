const API_KEY = import.meta.env.VITE_DOG_API_KEY;
const API_URL = import.meta.env.VITE_DOG_API_URL;
const IMG_URL = 'https://api.thedogapi.com/v1/images';

const headers = { 'x-api-key': API_KEY };

export async function buscarRacas() {
  const res = await fetch(`${API_URL}?limit=200`, { headers });
  if (!res.ok) throw new Error('Erro ao buscar raças da TheDogAPI');
  const racas = await res.json();

  // A API de raças nem sempre retorna raca.image preenchida.
  // Buscamos as imagens separadamente pelo reference_image_id de cada raça.
  const comImageId = racas.filter(r => r.reference_image_id);

  if (comImageId.length === 0) return racas;

  // Busca em lotes de 100 para não sobrecarregar
  const LOTE = 100;
  const mapaImagens = {};

  for (let i = 0; i < comImageId.length; i += LOTE) {
    const lote = comImageId.slice(i, i + LOTE);
    await Promise.all(
      lote.map(async (raca) => {
        try {
          const imgRes = await fetch(`${IMG_URL}/${raca.reference_image_id}`, { headers });
          if (imgRes.ok) {
            const imgData = await imgRes.json();
            mapaImagens[raca.id] = imgData.url;
          }
        } catch {
          // silencia falhas individuais
        }
      })
    );
  }

  // Injeta a URL correta em cada raça
  return racas.map(r => ({
    ...r,
    image: {
      ...r.image,
      url: mapaImagens[r.id] || r.image?.url || null,
    },
  }));
}

export async function buscarRacaPorId(id) {
  const res = await fetch(`${API_URL}/${id}`, { headers });
  if (!res.ok) throw new Error('Raça não encontrada');
  const raca = await res.json();

  // Garante que a imagem está preenchida
  if (raca.reference_image_id && !raca.image?.url) {
    try {
      const imgRes = await fetch(`${IMG_URL}/${raca.reference_image_id}`, { headers });
      if (imgRes.ok) {
        const imgData = await imgRes.json();
        raca.image = { ...raca.image, url: imgData.url };
      }
    } catch { /* silencia */ }
  }

  return raca;
}
