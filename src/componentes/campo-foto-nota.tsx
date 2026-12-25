"use client";

import { useEffect, useRef, useState } from "react";
import { TextoComIcone } from "@/componentes/icone-clay";
import { useIdioma } from "@/componentes/provedor-idioma";
import { traduzirErro } from "@/lib/traduzir-erro";

const MAX_LADO = 1280;
const MAX_BYTES = 600_000;

async function comprimirCanvas(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const qualidade of [0.82, 0.72, 0.62]) {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", qualidade);
    });
    if (blob && blob.size > 0 && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error("foto");
}

function canvasDaImagem(fonte: CanvasImageSource, largura: number, altura: number): HTMLCanvasElement {
  const escala = Math.min(1, MAX_LADO / Math.max(largura, altura));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(largura * escala));
  canvas.height = Math.max(1, Math.round(altura * escala));
  const contexto = canvas.getContext("2d");
  if (!contexto) throw new Error("foto");
  contexto.drawImage(fonte, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function CampoFotoNota({
  id,
  valor,
  onChange,
}: {
  id: string;
  valor: Blob | null;
  onChange: (valor: Blob | null) => void;
}) {
  const { idioma, textos } = useIdioma();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [erro, setErro] = useState("");
  const [previa, setPrevia] = useState<string | null>(null);
  const [cameraAberta, setCameraAberta] = useState(false);
  const [abrindo, setAbrindo] = useState(false);

  function pararCamera() {
    streamRef.current?.getTracks().forEach((trilha) => trilha.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraAberta(false);
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((trilha) => trilha.stop());
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!cameraAberta || !video || !stream) return;
    video.srcObject = stream;
    void video.play();
  }, [cameraAberta]);

  useEffect(() => {
    if (!valor) {
      setPrevia((atual) => {
        if (atual) URL.revokeObjectURL(atual);
        return null;
      });
      return;
    }
    const url = URL.createObjectURL(valor);
    setPrevia((atual) => {
      if (atual) URL.revokeObjectURL(atual);
      return url;
    });
    return () => URL.revokeObjectURL(url);
  }, [valor]);

  async function abrirCamera() {
    setErro("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setErro(textos.semCamera);
      return;
    }
    setAbrindo(true);
    try {
      pararCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" } },
      });
      streamRef.current = stream;
      setCameraAberta(true);
    } catch {
      pararCamera();
      setErro(textos.permitaCamera);
    } finally {
      setAbrindo(false);
    }
  }

  async function capturar() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setErro(textos.cameraSemNota);
      return;
    }
    try {
      const canvas = canvasDaImagem(video, video.videoWidth, video.videoHeight);
      onChange(await comprimirCanvas(canvas));
      pararCamera();
      setErro("");
    } catch {
      setErro(textos.falhaCaptura);
    }
  }

  return (
    <div className="campo campo-foto">
      <p className="campo-foto-rotulo" id={`${id}-rotulo`}>
        {textos.fotoDaNota}
      </p>
      {valor && previa && !cameraAberta ? (
        <div className="campo-foto-preview">
          <img src={previa} alt={textos.previaNota} />
          <button className="botao-mini" type="button" onClick={() => onChange(null)}>
            <TextoComIcone icone="camera">{textos.tirarDeNovo}</TextoComIcone>
          </button>
        </div>
      ) : null}
      {cameraAberta ? (
        <div className="campo-foto-camera">
          <video
            ref={videoRef}
            className="campo-foto-video"
            playsInline
            muted
            autoPlay
            aria-labelledby={`${id}-rotulo`}
          />
          <button className="botao" type="button" onClick={() => void capturar()}>
            <TextoComIcone icone="camera">{textos.capturarFoto}</TextoComIcone>
          </button>
          <button className="botao botao-secundario" type="button" onClick={pararCamera}>
            <TextoComIcone icone="fechar">{textos.fecharCamera}</TextoComIcone>
          </button>
        </div>
      ) : null}
      {!valor && !cameraAberta ? (
        <button
          className="botao botao-secundario"
          type="button"
          disabled={abrindo}
          aria-labelledby={`${id}-rotulo`}
          onClick={() => void abrirCamera()}
        >
          <TextoComIcone icone="camera">{abrindo ? textos.abrindoCamera : textos.tirarFotoNota}</TextoComIcone>
        </button>
      ) : null}
      {valor && !cameraAberta ? (
        <button className="botao botao-secundario" type="button" disabled={abrindo} onClick={() => void abrirCamera()}>
          <TextoComIcone icone="camera">{abrindo ? textos.abrindoCamera : textos.tirarOutraFoto}</TextoComIcone>
        </button>
      ) : null}
      {erro ? (
        <p className="ajuda" role="alert">
          {traduzirErro(erro, idioma)}
        </p>
      ) : (
        <p className="ajuda">{textos.aponteCamera}</p>
      )}
    </div>
  );
}
