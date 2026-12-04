// Northern Vietnamese female expressive narration engine.
// Priority:
//   1. Browser/Edge "Microsoft HoaiMy Online (Natural)" (Northern Vietnamese female neural)
//   2. Desktop Go backend POST /api/tts (Northern Vietnamese female MP3 with local offline cache)
//   3. Any genuine local Vietnamese (vi-VN) voice (prefers female)
//   4. Strict guard: NEVER falls back to an English or foreign voice.

export interface SpeakCallbacks {
  onLoading?: () => void;
  onStart?: (voiceLabel: string) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
  speed?: 'slow' | 'normal';
}

export function formatVietnameseLessonForSpeech(raw: string): string {
  let text = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, ' ')
    .replace(/[•·]/g, ', ')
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
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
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
    const spokenText = formatVietnameseLessonForSpeech(rawText);
    if (!spokenText) {
      callbacks.onEnd?.();
      return;
    }

    const isSlow = callbacks.speed === 'slow';
    callbacks.onLoading?.();

    const browserBest = await pickBestVietnameseVoice();
    if (mySeq !== this.sessionSeq) return;
    if (browserBest && browserBest.score >= 100) {
      this.speakWithBrowserVoice(spokenText, browserBest.voice, mySeq, isSlow, callbacks);
      return;
    }

    const ac = new AbortController();
    this.abortCtrl = ac;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: spokenText, speed: isSlow ? 0.78 : 0.94 }),
        signal: ac.signal,
      });
      if (mySeq !== this.sessionSeq) return;

      if (res.ok && res.headers.get('content-type')?.includes('audio')) {
        const blob = await res.blob();
        if (mySeq !== this.sessionSeq) return;

        const url = URL.createObjectURL(blob);
        this.audioUrl = url;
        const audio = new Audio(url);
        audio.playbackRate = isSlow ? 0.82 : 0.96;
        if ('preservesPitch' in audio) {
          audio.preservesPitch = true;
        }
        this.audio = audio;

        audio.onended = () => {
          if (mySeq === this.sessionSeq) {
            this.stop();
            callbacks.onEnd?.();
          }
        };
        audio.onerror = () => {
          if (mySeq === this.sessionSeq) {
            this.stop();
            callbacks.onError?.('Không thể phát âm thanh giọng đọc. Vui lòng thử lại nhé!');
          }
        };

        await audio.play();
        if (mySeq !== this.sessionSeq) return;
        callbacks.onStart?.(isSlow ? 'Giọng nữ miền Bắc (Chậm)' : 'Giọng nữ miền Bắc');
        return;
      }
    } catch {
      if (mySeq !== this.sessionSeq) return;
    } finally {
      if (this.abortCtrl === ac) {
        this.abortCtrl = null;
      }
    }

    if (browserBest) {
      this.speakWithBrowserVoice(spokenText, browserBest.voice, mySeq, isSlow, callbacks);
      return;
    }

    callbacks.onError?.(
      'Chưa tải được giọng đọc nữ miền Bắc vì máy chưa kết nối mạng (và Windows chưa cài gói giọng Tiếng Việt). Hãy kết nối mạng 1 lần để nghe và lưu tự động bài đọc vào máy nhé!',
    );
  }

  private speakWithBrowserVoice(
    text: string,
    voice: SpeechSynthesisVoice,
    mySeq: number,
    isSlow: boolean,
    callbacks: SpeakCallbacks,
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      callbacks.onError?.('Trình duyệt hiện tại không hỗ trợ phát giọng nói.');
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = voice;
    utter.lang = 'vi-VN';
    utter.rate = isSlow ? 0.78 : 0.94;
    utter.pitch = 1.02;

    const label = voice.name.toLowerCase().includes('hoaimy')
      ? isSlow
        ? 'Cô Hoài My (Đọc chậm)'
        : 'Cô Hoài My (Nữ miền Bắc)'
      : 'Giọng Tiếng Việt';

    utter.onstart = () => {
      if (mySeq === this.sessionSeq) {
        callbacks.onStart?.(label);
      }
    };
    utter.onend = () => {
      if (mySeq === this.sessionSeq) {
        callbacks.onEnd?.();
      }
    };
    utter.onerror = () => {
      if (mySeq === this.sessionSeq) {
        callbacks.onEnd?.();
      }
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    callbacks.onStart?.(label);
  }
}

export const vietnameseSpeaker = new VietnameseSpeaker();
