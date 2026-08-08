interface CanvasInput {
  quote: string;
  bookName: string;
  bookAuthor: string;
  storeNames: string;
  preorderUrl: string;
  anchor?: { title: string; kind: string; thumbnail: string | null } | null;
}

function esc(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ??
      character,
  );
}

function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  let truncated = false;
  for (const word of words) {
    if (word.length > maxChars && !current) {
      current = `${word.slice(0, maxChars - 1)}…`;
      truncated = true;
      break;
    }
    if (`${current} ${word}`.trim().length > maxChars) {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        truncated = true;
        break;
      }
    } else current = `${current} ${word}`.trim();
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (truncated && lines.length)
    lines[lines.length - 1] = `${lines[lines.length - 1]?.replace(/[\s.,;:!?—-]+$/, "")}…`;
  return lines;
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return `data:${response.headers?.get?.("content-type") ?? "image/jpeg"};base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}

function trimWords(s: string, maxWords: number = 40): string {
  const words = s.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return s.trim();
  return words.slice(0, maxWords).join(" ") + "…";
}

export async function renderCanvasSvgOnServer(data: CanvasInput) {
  const width = 720;
  const height = 1280;
  const safeQuote = trimWords(data.quote, 40);
  const quoteLines = wrap(safeQuote, 30, 8);
  const lineHeight = 56;
  const textStartY = (height - quoteLines.length * lineHeight) / 2 - 40;

  const backdrop = `
    <defs>
      <linearGradient id="leather" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#181412"/>
        <stop offset="50%" stop-color="#0e0c0a"/>
        <stop offset="100%" stop-color="#080605"/>
      </linearGradient>
      <linearGradient id="gold" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#F3E5AB"/>
        <stop offset="50%" stop-color="#D4AF37"/>
        <stop offset="100%" stop-color="#AA7C11"/>
      </linearGradient>
      <linearGradient id="spineShadow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="rgba(0,0,0,0.7)"/>
        <stop offset="70%" stop-color="rgba(0,0,0,0.1)"/>
        <stop offset="100%" stop-color="transparent"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#leather)"/>
    <!-- Book Spine Strip on Left -->
    <rect x="0" y="0" width="48" height="${height}" fill="#100d0a"/>
    <line x1="48" y1="0" x2="48" y2="${height}" stroke="url(#gold)" stroke-width="2"/>
    <!-- Spine Ribs -->
    <line x1="0" y1="180" x2="48" y2="180" stroke="url(#gold)" stroke-width="3"/>
    <line x1="0" y1="188" x2="48" y2="188" stroke="url(#gold)" stroke-width="1.5"/>
    <line x1="0" y1="1100" x2="48" y2="1100" stroke="url(#gold)" stroke-width="3"/>
    <line x1="0" y1="1108" x2="48" y2="1108" stroke="url(#gold)" stroke-width="1.5"/>
    <!-- Spine Crease Shadow -->
    <rect x="49" y="0" width="30" height="${height}" fill="url(#spineShadow)"/>
  `;

  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${backdrop}<g transform="translate(100 120)"><text x="0" y="0" font-family="monospace" font-size="14" fill="#D4AF37" letter-spacing="3">BOOK PASSAGE · BOUND EDITION</text></g><g font-family="'Georgia', serif" fill="#e8e4db" font-size="38">${quoteLines.map((line, index) => `<text x="100" y="${textStartY + index * lineHeight}">${esc(line)}</text>`).join("")}</g><g transform="translate(100 ${height - 150})"><line x1="0" y1="0" x2="${width - 160}" y2="0" stroke="rgba(212,175,55,0.3)"/><text x="0" y="42" font-family="serif" font-size="32" font-weight="bold" fill="#ffffff">${esc(data.bookName)}</text><text x="0" y="72" font-family="monospace" font-size="13" fill="rgba(232,228,219,0.7)" letter-spacing="2">BY ${esc(data.bookAuthor.toUpperCase())}</text><text x="0" y="104" font-family="monospace" font-size="12" fill="#D4AF37" letter-spacing="1">PRE-ORDER · ${esc(data.preorderUrl)}</text></g></svg>`,
  };
}
