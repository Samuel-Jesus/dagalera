type ConfigEvolution = {
  url: string;
  chave: string;
  instancia: string;
};

export function evolutionConfigurada(): boolean {
  return configEvolution() != null;
}

function configEvolution(): ConfigEvolution | null {
  const url = process.env.EVOLUTION_API_URL?.trim().replace(/\/+$/, "") ?? "";
  const chave = process.env.EVOLUTION_API_KEY?.trim() ?? "";
  const instancia = process.env.EVOLUTION_INSTANCE?.trim() ?? "";
  if (!url || !chave || !instancia) return null;
  return { url, chave, instancia };
}

export async function enviarTextoEvolution(numero: string, texto: string): Promise<boolean> {
  const config = configEvolution();
  if (!config) return false;

  const destino = `${config.url}/message/sendText/${encodeURIComponent(config.instancia)}`;
  const cabecalhos = {
    apikey: config.chave,
    "content-type": "application/json",
  };

  const primeira = await fetch(destino, {
    method: "POST",
    headers: cabecalhos,
    body: JSON.stringify({ number: numero, text: texto }),
  });
  if (primeira.ok) return true;

  const segunda = await fetch(destino, {
    method: "POST",
    headers: cabecalhos,
    body: JSON.stringify({ number: numero, textMessage: { text: texto } }),
  });
  return segunda.ok;
}
