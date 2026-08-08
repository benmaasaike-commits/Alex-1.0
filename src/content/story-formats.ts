import type { DocumentType } from "@/lib/spook";

export interface StoryFormat {
  format: string;
  type: DocumentType;
}

/** Canonical per-story format/label + document type override (id 1..54). */
export const STORY_FORMATS: Record<number, StoryFormat> = {
  1: { format: "Recovered abandoned land-plot file", type: "A" },
  2: { format: "Eyes-only military intelligence dispatch", type: "C" },
  3: { format: "Anonymous handwritten account, passed hand to hand", type: "A" },
  4: { format: "Oral fireside tale, transcribed", type: "B" },
  5: { format: "Field incident account", type: "C" },
  6: { format: "School dormitory report", type: "C" },
  7: { format: "Note passed between desks", type: "A" },
  8: { format: "Unsent letter", type: "A" },
  9: { format: "Police patrol occurrence book", type: "C" },
  10: { format: "Ship's log (M.V. Kilindi Star)", type: "C" },
  11: { format: "NGO field-worker account", type: "B" },
  12: { format: "Police case file extract", type: "C" },
  13: { format: "Oral regional testimony", type: "B" },
  14: { format: "Oral homecoming tale, as elders tell it", type: "B" },
  15: { format: "Site survey account", type: "C" },
  16: { format: "Military signals log (1938, reopened)", type: "C" },
  17: { format: "Corporate incident report", type: "C" },
  18: { format: "Detective's recovered case notebook", type: "A" },
  19: { format: "Postcard", type: "A" },
  20: { format: "Anonymous postmarked letter", type: "A" },
  21: { format: "Livestream/video transcript (Chernobyl)", type: "B" },
  22: { format: "Overheard bar story", type: "B" },
  23: { format: 'Found-footage "final cut" notes', type: "A" },
  24: { format: "Missing-person flyer", type: "A" },
  25: { format: "Geological/travel survey account", type: "C" },
  26: { format: "Estate/residence history", type: "C" },
  27: { format: "Unfinished ethnographic field survey", type: "C" },
  28: { format: "Real-estate listing", type: "A" },
  29: { format: "GPS expedition log", type: "C" },
  30: { format: "Cryptid field survey (Olgoi-Khorkhoi)", type: "C" },
  31: { format: "Oral tally-stick record", type: "B" },
  32: { format: "Institutional record (1645–present)", type: "C" },
  33: { format: "Security guard's shift log", type: "C" },
  34: { format: "Security duty posting report", type: "C" },
  35: { format: "Resident's room account", type: "A" },
  36: { format: '"Pass quietly" warning notice', type: "A" },
  37: { format: "Local street record / oral account", type: "B" },
  38: { format: "Unpublished research memo", type: "C" },
  39: { format: "Oral folklore account", type: "B" },
  40: { format: "Witness transcript, verbatim", type: "B" },
  41: { format: "Municipal archive record (1897)", type: "C" },
  42: { format: "Expedition account (Rwenzori)", type: "C" },
  43: { format: "Transit authority incident notice", type: "C" },
  44: { format: "Campfire tale", type: "B" },
  45: { format: "Automated hospital vitals log", type: "C" },
  46: { format: "Final diary entry", type: "A" },
  47: { format: "Recovered social posts/session recordings", type: "B" },
  48: { format: "Independent researcher's case file", type: "A" },
  49: { format: "Schoolyard rumor, passed note", type: "B" },
  50: { format: "System-warning pop-up window", type: "C" },
  51: { format: "Alpine search-and-rescue report", type: "C" },
  52: { format: "Deceased occupant's estate inventory", type: "C" },
  53: { format: "Evidence/exhibit tag, chain of custody", type: "C" },
  54: { format: "Narrative verse", type: "A" },
};

export function storyFormat(id: number): string {
  return STORY_FORMATS[id]?.format ?? "Archival record";
}

export function storyFormatType(id: number, fallback: DocumentType): DocumentType {
  return STORY_FORMATS[id]?.type ?? fallback;
}
