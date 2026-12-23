const TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);
export const MAX_BYTES_NOTA = 600_000;
export const MAX_NOTAS_EVENTO = 40;

export type FotoNota = {
  bytes: Buffer;
  tipo: string;
};

export function fotoNotaValida(bytes: Buffer, tipo: string): FotoNota | null {
  if (!TIPOS.has(tipo) || bytes.length === 0 || bytes.length > MAX_BYTES_NOTA) {
    return null;
  }
  return { bytes, tipo };
}

export function bytesDaFoto(valor: unknown): Uint8Array | null {
  if (!valor) return null;
  if (valor instanceof Uint8Array) return valor;
  if (Buffer.isBuffer(valor)) return new Uint8Array(valor);
  return null;
}
