/**
 * Client-side PDF text extractor with FlateDecode decompression and strict
 * natural-language filtering so compressed binary streams never leak as gibberish.
 */

function decodePdfLiteralString(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, " ")
    .replace(/\\t/g, " ")
    .replace(/\\\(/g, "(")
    .replace(/\\\)/g, ")")
    .replace(/\\\\/g, "\\")
    .replace(/\\[0-7]{1,3}/g, " ")
    .replace(/[^\x20-\x7E\n]/g, " ");
}

/**
 * Reject binary/compressed stream garbage like "I j v Y e mCJ <f$" or "] g X % 2 ` ekK".
 */
export function isReadableSyllabusLine(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 4 || trimmed.length > 180) return false;

  // Reject lines containing rare binary-soup symbols
  if (/[~^`|\\<>{}$@]/.test(trimmed)) return false;

  const nonSpace = trimmed.replace(/\s+/g, "");
  if (nonSpace.length < 3) return false;

  const letters = (nonSpace.match(/[a-zA-Z]/g) ?? []).length;
  const weirdPunct = (nonSpace.match(/[^a-zA-Z0-9.,:;()\-/&+'"]/g) ?? []).length;

  // Must be mostly alphabetic and low in weird punctuation
  if (letters / nonSpace.length < 0.65) return false;
  if (weirdPunct / nonSpace.length > 0.12) return false;

  // Must contain at least one plausible word (>= 3 letters with at least 1 vowel)
  const words = trimmed.match(/[a-zA-Z]{3,}/g) ?? [];
  const plausibleWords = words.filter((w) => /[aeiouyAEIOUY]/.test(w));
  if (plausibleWords.length === 0) return false;

  // Reject lines made mostly of single-letter fragments like "w l # ': zS *G"
  const tokens = trimmed.split(/\s+/);
  const singleCharTokens = tokens.filter((t) => t.length === 1 && !/^[aI&0-9-]$/i.test(t)).length;
  if (tokens.length >= 4 && singleCharTokens / tokens.length > 0.35) {
    return false;
  }

  return true;
}

async function inflateBytes(bytes: Uint8Array): Promise<string | null> {
  if (typeof DecompressionStream === "undefined") return null;

  for (const format of ["deflate", "deflate-raw"] as const) {
    try {
      const ds = new DecompressionStream(format);
      const writer = ds.writable.getWriter();
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      void writer.write(copy);
      void writer.close();

      const response = new Response(ds.readable);
      const buf = await response.arrayBuffer();
      return new TextDecoder("latin1").decode(buf);
    } catch {
      // Try next deflate framing
    }
  }
  return null;
}

function extractTextOperators(content: string): string[] {
  const lines: string[] = [];

  // Extract from BT ... ET text blocks first
  const btBlocks = content.match(/BT[\s\S]{1,8000}?ET/g) ?? [content];
  for (const block of btBlocks) {
    // Match TJ arrays: [(abc) -20 (def)] TJ
    const tjArrays = block.match(/\[([\s\S]{1,1200}?)\]\s*TJ/g) ?? [];
    for (const arr of tjArrays) {
      const parts: string[] = [];
      const strRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
      let m: RegExpExecArray | null;
      while ((m = strRe.exec(arr)) !== null) {
        parts.push(decodePdfLiteralString(m[1]));
      }
      const joined = parts.join("").replace(/\s+/g, " ").trim();
      if (isReadableSyllabusLine(joined)) {
        lines.push(joined);
      }
    }

    // Match simple Tj / ' / " text operators: (Hello) Tj
    const tjSimple = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|'|")/g;
    let sm: RegExpExecArray | null;
    while ((sm = tjSimple.exec(block)) !== null) {
      const decoded = decodePdfLiteralString(sm[1]).replace(/\s+/g, " ").trim();
      if (isReadableSyllabusLine(decoded)) {
        lines.push(decoded);
      }
    }
  }

  return lines;
}

export interface PdfExtractionResult {
  text: string;
  usedStarterFallback: boolean;
}

export async function extractReadablePdfText(
  file: File
): Promise<PdfExtractionResult> {
  const cleanSubject =
    file.name
      .replace(/\.pdf$/i, "")
      .replace(/[_-]+/g, " ")
      .trim() || "Exam Prep";

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const rawLatin1 = new TextDecoder("latin1").decode(bytes);

  const collected: string[] = [];

  // 1. Decompress FlateDecode streams and extract PDF text operators
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  let streamsChecked = 0;

  while ((match = streamRe.exec(rawLatin1)) !== null && streamsChecked < 60) {
    streamsChecked++;
    const headerSlice = rawLatin1.slice(
      Math.max(0, match.index - 220),
      match.index
    );

    const streamStart = match.index + match[0].indexOf(match[1]);
    const streamEnd = streamStart + match[1].length;
    const streamBytes = bytes.slice(streamStart, streamEnd);

    let decodedStream: string | null = null;
    if (/\/FlateDecode/i.test(headerSlice)) {
      decodedStream = await inflateBytes(streamBytes);
    } else if (!/\/DCTDecode|\/JPXDecode|\/JBIG2Decode/i.test(headerSlice)) {
      decodedStream = match[1];
    }

    if (decodedStream) {
      collected.push(...extractTextOperators(decodedStream));
    }

    if (collected.length >= 60) break;
  }

  // 2. Deduplicate while preserving order
  const uniqueLines: string[] = [];
  const seen = new Set<string>();
  for (const line of collected) {
    const key = line.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueLines.push(line);
    }
  }

  if (uniqueLines.length >= 2) {
    return {
      text: `Subject: ${cleanSubject}\n${uniqueLines.slice(0, 28).join("\n")}`,
      usedStarterFallback: false,
    };
  }

  return {
    text: `Subject: ${cleanSubject}\nModule 1: Core Concepts\n- Core Definitions & Fundamentals [HIGH YIELD]\n- Key Formulas & Worked Examples [HIGH YIELD]\n- Rapid Revision & Exam Pitfalls`,
    usedStarterFallback: true,
  };
}
