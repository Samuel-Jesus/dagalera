import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pastaPublica = path.join(raiz, "public");
const pastaApp = path.join(raiz, "src", "app");
const chrome =
  [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ].find((arquivo) => existsSync(arquivo)) ?? "";

if (!chrome) {
  throw new Error("Chrome ou Edge é necessário para gerar os ícones.");
}

const icone = require("@fortawesome/free-solid-svg-icons/faChampagneGlasses");
const caminho = Array.isArray(icone.faChampagneGlasses.icon[4])
  ? icone.faChampagneGlasses.icon[4].join("")
  : icone.faChampagneGlasses.icon[4];

function htmlIcone(tamanho, margem) {
  const lado = tamanho - margem * 2;
  const iconeLado = Math.round(lado * 0.58);
  const iconeX = margem + Math.round((lado - iconeLado) / 2);
  const iconeY = margem + Math.round((lado - iconeLado * (512 / 640)) / 2) + Math.round(lado * 0.02);
  const raio = Math.round(lado * 0.28);
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;width:${tamanho}px;height:${tamanho}px;overflow:hidden;background:#f7f2fc">
    <svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}" viewBox="0 0 ${tamanho} ${tamanho}">
      <rect width="${tamanho}" height="${tamanho}" fill="#f7f2fc"/>
      <rect x="${margem}" y="${margem + Math.round(lado * 0.035)}" width="${lado}" height="${lado}" rx="${raio}" fill="#e39bb8"/>
      <rect x="${margem}" y="${margem}" width="${lado}" height="${lado}" rx="${raio}" fill="#ffb4d0"/>
      <rect x="${margem + Math.round(lado * 0.08)}" y="${margem + Math.round(lado * 0.06)}" width="${Math.round(lado * 0.84)}" height="${Math.round(lado * 0.28)}" rx="${Math.round(lado * 0.14)}" fill="#ffd0e2"/>
      <g transform="translate(${iconeX} ${iconeY}) scale(${iconeLado / 640})">
        <path fill="#2f2548" d="${caminho}"/>
      </g>
    </svg>
  </body>
</html>`;
}

function capturar(html, destino, tamanho) {
  const pasta = path.join(tmpdir(), "dagalera-icones-pwa");
  mkdirSync(pasta, { recursive: true });
  const origem = path.join(pasta, `icone-${tamanho}.html`);
  const captura = path.join(pasta, `captura-${tamanho}.png`);
  writeFileSync(origem, html);
  const resultado = spawnSync(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${tamanho},${tamanho}`,
      `--screenshot=${captura}`,
      `file:///${origem.replaceAll("\\", "/")}`,
    ],
    { encoding: "utf8" },
  );
  if (resultado.status !== 0 || !existsSync(captura)) {
    throw new Error(resultado.stderr || `Falha ao capturar ${destino}`);
  }
  copyFileSync(captura, destino);
}

mkdirSync(pastaPublica, { recursive: true });

const arquivos = [
  { nome: path.join(pastaPublica, "icone-192.png"), tamanho: 192, margem: 16 },
  { nome: path.join(pastaPublica, "icone-512.png"), tamanho: 512, margem: 40 },
  { nome: path.join(pastaPublica, "icone-mascara-512.png"), tamanho: 512, margem: 72 },
  { nome: path.join(pastaPublica, "icone-180.png"), tamanho: 180, margem: 14 },
  { nome: path.join(pastaApp, "icon.png"), tamanho: 512, margem: 40 },
  { nome: path.join(pastaApp, "apple-icon.png"), tamanho: 180, margem: 14 },
];

for (const arquivo of arquivos) {
  capturar(htmlIcone(arquivo.tamanho, arquivo.margem), arquivo.nome, arquivo.tamanho);
}

rmSync(path.join(tmpdir(), "dagalera-icones-pwa"), { recursive: true, force: true });
console.log("Ícones do PWA gerados.");
