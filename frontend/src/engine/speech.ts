// Expressive Northern Vietnamese female narration engine with natural breathing pauses
// and clear primary-school pronunciation for letter pairs (A a, B b, E e, Ch ch...).
//
// Priority:
//   1. Browser/Edge "Microsoft HoaiMy Online (Natural)" (expressive neural Northern female)
//   2. Desktop Go backend POST /api/tts (Northern female MP3, prefetched phrase-by-phrase with calm pauses)
//   3. Genuine local Vietnamese (vi-VN) voice (prefers female)
//   4. Strict guard: NEVER falls back to an English or foreign voice.

export interface SpeakCallbacks {
  onLoading?: () => void;
  onStart?: (voiceLabel: string) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
  speed?: 'slow' | 'normal';
}

export interface SpeechSegment {
  text: string;
  pauseAfterMs: number;
}

const DIGRAPH_NAMES: Record<string, string> = {
  ch: 'âm chờ',
  kh: 'âm khờ',
  gi: 'âm gi',
  gh: 'âm gờ ghép',
  nh: 'âm nhờ',
  ng: 'âm ngờ đơn',
  ngh: 'âm ngờ ghép',
  tr: 'âm trờ',
  th: 'âm thờ',
  ph: 'âm phờ',
  qu: 'âm quờ',
};

const SINGLE_LETTER_PHONETIC: Record<string, string> = {
  a: 'a',
  ă: 'á',
  â: 'ớ',
  b: 'bờ',
  c: 'cờ',
  d: 'dờ',
  đ: 'đờ',
  e: 'e',
  ê: 'ê',
  g: 'gờ',
  h: 'hờ',
  i: 'i',
  k: 'ca',
  l: 'lờ',
  m: 'mờ',
  n: 'nờ',
  o: 'o',
  ô: 'ô',
  ơ: 'ơ',
  p: 'pờ',
  q: 'cu',
  r: 'rờ',
  s: 'sờ',
  t: 'tờ',
  u: 'u',
  ư: 'ư',
  v: 'vờ',
  x: 'xờ',
  y: 'i dài',
};

export function pronounceVietnameseSymbol(sym: string): string {
  const clean = sym.trim().toLowerCase();
  if (clean.startsWith('dấu ')) return clean;
  if (DIGRAPH_NAMES[clean]) return DIGRAPH_NAMES[clean];
  if (SINGLE_LETTER_PHONETIC[clean]) return `chữ ${SINGLE_LETTER_PHONETIC[clean]}`;
  if (clean.includes('/')) {
    return clean
      .split('/')
      .map((part) => pronounceVietnameseSymbol(part))
      .join(' và ');
  }
  return `vần ${clean}`;
}

/**
 * Normalizes Vietnamese textbook titles, paired letters ("A a", "B b", "Ch ch"),
 * and spelling rules into warm, unhurried spoken Vietnamese with explicit pause markers ("||").
 */
export function formatVietnameseLessonForSpeech(raw: string): string {
  let text = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, ' ')
    .replace(/[•·]/g, ', ');

  // 1. Expand digraph pairs like "Ch ch", "Kh kh", "Ngh ngh" so they are never rushed together
  text = text.replace(
    /\b(Ngh|Ch|Kh|Gi|Gh|Nh|Ng|Tr|Th|Ph|Qu)\s+(ngh|ch|kh|gi|gh|nh|ng|tr|th|ph|qu)\b/g,
    (match, upper: string, lower: string) => {
      if (upper.toLowerCase() !== lower.toLowerCase()) return match;
      const key = lower.toLowerCase();
      const spoken = DIGRAPH_NAMES[key] ?? lower;
      return `${spoken} viết hoa || ${spoken} viết thường ||`;
    },
  );

  // 2. Expand single Vietnamese letter pairs like "A a", "B b", "E e", "Ê ê", "D d", "Đ đ", "O o", "Ô ô", "Ơ ơ", "U u", "Ư ư"
  text = text.replace(
    /(^|[\s,:;("“])([AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY])\s+([aăâbcdđeêghiklmnoôơpqrstuưvxy])(?=$|[\s.,!?:;)"”])/g,
    (match, lead: string, upper: string, lower: string) => {
      if (upper.toLocaleLowerCase('vi-VN') !== lower.toLocaleLowerCase('vi-VN')) {
        return match;
      }
      const key = lower.toLocaleLowerCase('vi-VN');
      const spoken = SINGLE_LETTER_PHONETIC[key] ?? lower;
      return `${lead}chữ ${spoken} in hoa || và chữ ${spoken} in thường ||`;
    },
  );

  // 3. Spelling pairs & textbook abbreviations
  text = text
    .replace(/\bc\/k\b/gi, 'cờ và ca')
    .replace(/\bg\/gh\b/gi, 'gờ đơn và gờ ghép')
    .replace(/\bng\/ngh\b/gi, 'ngờ đơn và ngờ ghép')
    .replace(/\bch\/tr\b/gi, 'chờ và trờ')
    .replace(/\bs\/x\b/gi, 'sờ và xờ')
    .replace(/\bl\/n\b/gi, 'lờ và nờ')
    .replace(/\br\/d\/gi\b/gi, 'rờ, dờ và gi')
    .replace(/\bd\/gi\b/gi, 'dờ và gi')
    .replace(/\bv\/d\b/gi, 'vờ và dờ')
    .replace(/\bSGK\b/g, 'sách giáo khoa')
    .replace(/\bHK1\b/g, 'học kì một')
    .replace(/\bHK2\b/g, 'học kì hai')
    .replace(/→|⇒/g, ', thành ')
    .replace(/–|—/g, ', ');

  return text
    .replace(/(\s*\|\|\s*)+/g, ' || ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

/**
 * Splits spoken text into expressive phrases with calibrated silence pauses
 * (longer breathing room after paired letters & ellipses, calm rhythm between sentences).
 */
export function buildSpeechSegments(formatted: string, isSlow: boolean): SpeechSegment[] {
  const basePause = isSlow ? 520 : 320;
  const longPause = isSlow ? 700 : 480;

  const rawParts = formatted.split(/\s*\|\|\s*/).filter((s) => s.trim().length > 0);
  const segments: SpeechSegment[] = [];

  for (let pIdx = 0; pIdx < rawParts.length; pIdx++) {
    const part = rawParts[pIdx].trim();
    // Split at ellipsis or sentence endings while keeping punctuation attached
    const sentences = part
      .split(/(?<=[.!?…])\s+|\s*\.\.\.\s*/)
      .map((s) => s.trim())
      .filter(Boolean);

    sentences.forEach((sentence, sIdx) => {
      const isLastInPart = sIdx === sentences.length - 1;
      const isPauseAfterMarker = isLastInPart && pIdx < rawParts.length - 1;
      segments.push({
        text: sentence,
        pauseAfterMs: isPauseAfterMarker ? longPause : basePause,
      });
    });
  }

  return segments;
}

function scoreVietnameseVoice(v: SpeechSynthesisVoice): number {
  const lang = (v.lang || '').toLowerCase();
  const name = (v.name || '').toLowerCase();
  const isVi = lang.startsWith('vi') || name.includes('vietnam') || name.includes('tiếng việt');
  if (!isVi) return -1;

  let score = 20;
  if (name.includes('hoaimy') || name.includes('hoài my')) score += 80;
  if (name.includes('natural') || name.includes('online')) score += 20;
  if (name.includes('google')) score += 45;
  if (name.includes('linh') || name.includes('mai') || name.includes('lan') || name.includes('female') || name.includes('nữ')) {
    score += 30;
  }
  if (name.includes('namminh') || name.includes('nam minh') || name.includes('male')) {
    score -= 15;
  }
  return score;
}

async function waitForVoices(timeoutMs = 500): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const immediate = window.speechSynthesis.getVoices();
  if (immediate.length > 0) return immediate;

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.speechSynthesis.onvoiceschanged = null;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.onvoiceschanged = finish;
    window.setTimeout(finish, timeoutMs);
  });
}

async function pickBestVietnameseVoice(): Promise<{ voice: SpeechSynthesisVoice; score: number } | null> {
  const voices = await waitForVoices();
  let best: { voice: SpeechSynthesisVoice; score: number } | null = null;
  for (const v of voices) {
    const s = scoreVietnameseVoice(v);
    if (s > 0 && (!best || s > best.score)) {
      best = { voice: v, score: s };
    }
  }
  return best;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export class VietnameseSpeaker {
  private audio: HTMLAudioElement | null = null;
  private audioUrl: string | null = null;
  private abortCtrl: AbortController | null = null;
  private sessionSeq = 0;

  stop(): void {
    this.sessionSeq += 1;
    if (this.abortCtrl) {
      this.abortCtrl.abort();
      this.abortCtrl = null;
    }
    if (this.audio) {
      this.audio.pause();
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.src = '';
      this.audio = null;
    }
    if (this.audioUrl) {
      URL.revokeObjectURL(this.audioUrl);
      this.audioUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  async speak(rawText: string, callbacks: SpeakCallbacks = {}): Promise<void> {
    this.stop();
    const mySeq = this.sessionSeq;
    const formatted = formatVietnameseLessonForSpeech(rawText);
    const isSlow = callbacks.speed === 'slow';
    const segments = buildSpeechSegments(formatted, isSlow);
    if (segments.length === 0) {
      callbacks.onEnd?.();
      return;
    }

    callbacks.onLoading?.();

    // 1. Prefer Edge Microsoft HoaiMy Online (Natural) neural voice when natively available
    const browserBest = await pickBestVietnameseVoice();
    if (mySeq !== this.sessionSeq) return;
    if (browserBest && browserBest.score >= 100) {
      await this.speakSegmentsWithBrowserVoice(segments, browserBest.voice, mySeq, isSlow, callbacks);
      return;
    }

    // 2. Desktop Go backend /api/tts with pipelined prefetching & natural breathing pauses
    const backendOk = await this.speakSegmentsWithBackend(segments, mySeq, isSlow, callbacks);
    if (mySeq !== this.sessionSeq || backendOk) return;

    // 3. Fallback ONLY to genuine local Vietnamese voice (never English)
    if (browserBest) {
      await this.speakSegmentsWithBrowserVoice(segments, browserBest.voice, mySeq, isSlow, callbacks);
      return;
    }

    callbacks.onError?.(
      'Chưa tải được giọng đọc nữ miền Bắc vì máy chưa kết nối mạng (và Windows chưa cài gói giọng Tiếng Việt). Hãy kết nối mạng 1 lần để nghe và lưu tự động bài đọc vào máy nhé!',
    );
  }

  private async fetchSegmentAudio(text: string, speed: number, signal: AbortSignal): Promise<Blob | null> {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, speed }),
        signal,
      });
      if (res.ok && res.headers.get('content-type')?.includes('audio')) {
        return await res.blob();
      }
    } catch {
      return null;
    }
    return null;
  }

  private playAudioBlob(blob: Blob, playbackRate: number, mySeq: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (mySeq !== this.sessionSeq) {
        resolve(false);
        return;
      }
      if (this.audioUrl) {
        URL.revokeObjectURL(this.audioUrl);
      }
      const url = URL.createObjectURL(blob);
      this.audioUrl = url;
      const audio = new Audio(url);
      audio.playbackRate = playbackRate;
      if ('preservesPitch' in audio) {
        audio.preservesPitch = true;
      }
      this.audio = audio;

      audio.onended = () => resolve(true);
      audio.onerror = () => resolve(false);

      void audio.play().catch(() => resolve(false));
    });
  }

  private async speakSegmentsWithBackend(
    segments: SpeechSegment[],
    mySeq: number,
    isSlow: boolean,
    callbacks: SpeakCallbacks,
  ): Promise<boolean> {
    const ac = new AbortController();
    this.abortCtrl = ac;
    const reqSpeed = isSlow ? 0.74 : 0.88;
    const playRate = isSlow ? 0.86 : 0.94;

    try {
      let nextPromise: Promise<Blob | null> | null = this.fetchSegmentAudio(segments[0].text, reqSpeed, ac.signal);
      let started = false;

      for (let i = 0; i < segments.length; i++) {
        if (mySeq !== this.sessionSeq) return true;
        const blob = await nextPromise;
        if (mySeq !== this.sessionSeq) return true;

        if (!blob) {
          if (!started) return false;
          break;
        }

        // Prefetch the next phrase while the current phrase plays
        nextPromise =
          i + 1 < segments.length
            ? this.fetchSegmentAudio(segments[i + 1].text, reqSpeed, ac.signal)
            : null;

        if (!started) {
          started = true;
          callbacks.onStart?.(isSlow ? 'Cô giáo đọc chậm (Miền Bắc)' : 'Cô giáo đọc truyền cảm (Miền Bắc)');
        }

        const ok = await this.playAudioBlob(blob, playRate, mySeq);
        if (!ok || mySeq !== this.sessionSeq) return true;

        if (i + 1 < segments.length) {
          await sleep(segments[i].pauseAfterMs);
        }
      }

      if (mySeq === this.sessionSeq && started) {
        this.stop();
        callbacks.onEnd?.();
      }
      return started;
    } finally {
      if (this.abortCtrl === ac) {
        this.abortCtrl = null;
      }
    }
  }

  private async speakSegmentsWithBrowserVoice(
    segments: SpeechSegment[],
    voice: SpeechSynthesisVoice,
    mySeq: number,
    isSlow: boolean,
    callbacks: SpeakCallbacks,
  ): Promise<void> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      callbacks.onError?.('Trình duyệt hiện tại không hỗ trợ phát giọng nói.');
      return;
    }

    const label = voice.name.toLowerCase().includes('hoaimy')
      ? isSlow
        ? 'Cô Hoài My (Đọc chậm)'
        : 'Cô Hoài My (Truyền cảm)'
      : 'Giọng Tiếng Việt';

    callbacks.onStart?.(label);

    for (let i = 0; i < segments.length; i++) {
      if (mySeq !== this.sessionSeq) return;
      const seg = segments[i];
      await new Promise<void>((resolve) => {
        const utter = new SpeechSynthesisUtterance(seg.text);
        utter.voice = voice;
        utter.lang = 'vi-VN';
        utter.rate = isSlow ? 0.76 : 0.89;
        utter.pitch = 1.04;
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      });
      if (mySeq !== this.sessionSeq) return;
      if (i + 1 < segments.length) {
        await sleep(seg.pauseAfterMs);
      }
    }

    if (mySeq === this.sessionSeq) {
      callbacks.onEnd?.();
    }
  }
}

export const vietnameseSpeaker = new VietnameseSpeaker();
