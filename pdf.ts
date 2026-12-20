#!/usr/bin/env bun
// pdf: une las imagenes PNG/JPG de una carpeta en un solo PDF.
// Orden numerico jerarquico: 1, 1.1, 1.2, 2, 2.1 ... (los numeros salen del nombre).
// Salida: <carpeta>/PDF/<nombre-carpeta>.pdf
// Uso: pdf            (pide la ruta)
//      pdf "<ruta>"   (sin preguntar)
//      pdf --update   (actualiza el comando global instalado)

import { PDFDocument } from "pdf-lib";
import { selfUpdate } from "./self-update.ts";
import { mkdir, readdir, stat } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

const EXTS = new Set([".png", ".jpg", ".jpeg"]);

function numericKey(name: string): number[] {
  const stem = name.slice(0, name.length - extname(name).length);
  return [...stem.matchAll(/\d+/g)].map((m) => Number(m[0]));
}

// 1 < 1.1 < 1.2 < 2 < 10 (no alfabetico). Sin numero en un tramo cuenta como -1,
// asi "1" va antes que "1.1".
export function compareNames(a: string, b: string): number {
  const na = numericKey(a);
  const nb = numericKey(b);
  for (let i = 0; i < Math.max(na.length, nb.length); i++) {
    const x = na[i] ?? -1;
    const y = nb[i] ?? -1;
    if (x !== y) return x - y;
  }
  const la = a.toLowerCase();
  const lb = b.toLowerCase();
  return la < lb ? -1 : la > lb ? 1 : 0;
}

async function askPath(): Promise<string> {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  try {
    const raw = await rl.question("Ruta de entrada: ");
    return raw.trim().replace(/^["']|["']$/g, "");
  } finally {
    rl.close();
  }
}

async function main(): Promise<number> {
  if (process.argv.includes("--update")) return selfUpdate(import.meta.dir, "pdf");
  const raw = process.argv[2] ?? (await askPath());
  if (!raw) {
    console.error("Ruta vacia.");
    return 1;
  }
  const input = resolve(raw);

  const st = await stat(input).catch(() => null);
  if (!st?.isDirectory()) {
    console.error(`No es una carpeta: ${input}`);
    return 1;
  }

  const files = (await readdir(input))
    .filter((f) => EXTS.has(extname(f).toLowerCase()))
    .sort(compareNames);
  if (files.length === 0) {
    console.error("No hay PNG/JPG en la carpeta.");
    return 1;
  }

  const doc = await PDFDocument.create();
  for (const file of files) {
    const bytes = new Uint8Array(await Bun.file(join(input, file)).arrayBuffer());
    const isPng = extname(file).toLowerCase() === ".png";
    const img = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    const page = doc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    console.log(`[ok] ${file}`);
  }

  const outDir = join(input, "PDF");
  await mkdir(outDir, { recursive: true });
  const outFile = join(outDir, `${basename(input)}.pdf`);
  await Bun.write(outFile, await doc.save());
  console.log(`${files.length} paginas -> ${outFile}`);
  return 0;
}

process.exit(await main());
