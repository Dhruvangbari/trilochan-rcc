"use client";

import { useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type SpeechLang = "en-IN" | "mr-IN" | "hi-IN";

// Common Marathi & Hindi spoken phrases mapped to catalogue search keywords
const MULTILINGUAL_ALIASES: Array<[RegExp, string]> = [
  [/सिमेंटच्या कुंड्या|कुंडी|कुंड्या|गमला|गमले|सीमेंट का गमला/i, "pot"],
  [/बागेसाठी बाक|बाक|बेंच|बगीचे की बेंच|बेंच/i, "bench"],
  [/कंपाउंड वॉल|भिंत|सीमा दीवार|दीवार/i, "wall"],
  [/चेंबर कव्हर|चेंबर|चैंबर कवर|ढक्कन/i, "chamber"],
  [/जाळी|सीमेंट जाली|जाली/i, "jali"],
  [/प्लांटर|कुंडा/i, "planter"],
];

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function VoiceSearchButton({
  onTranscript,
}: {
  onTranscript: (text: string) => void;
}) {
  const [lang, setLang] = useState<SpeechLang>("en-IN");
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleVoiceClick = () => {
    setNotice(null);
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setNotice("Voice search is not supported in this browser — type to search instead.");
      return;
    }

    try {
      const recognition = new Rec();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setListening(true);

      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript?.trim() ?? "";
        if (!spoken) return;
        let normalized = spoken;
        for (const [pattern, mapped] of MULTILINGUAL_ALIASES) {
          if (pattern.test(spoken)) {
            normalized = mapped;
            break;
          }
        }
        onTranscript(normalized);
        setNotice(`Heard: "${spoken}"`);
      };
      recognition.onerror = () => {
        setNotice("Could not capture speech — check microphone permission or type instead.");
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognition.start();
    } catch {
      setListening(false);
      setNotice("Voice search unavailable on this device.");
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <select
          aria-label="Voice search language"
          value={lang}
          onChange={(e) => setLang(e.target.value as SpeechLang)}
          className="min-h-9 rounded-sm border border-border-strong bg-canvas px-2 text-xs text-ink"
        >
          <option value="en-IN">EN</option>
          <option value="mr-IN">मराठी</option>
          <option value="hi-IN">हिन्दी</option>
        </select>
        <button
          type="button"
          onClick={handleVoiceClick}
          aria-pressed={listening}
          aria-label={listening ? "Listening for product search" : "Search by voice"}
          className={cn(
            "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-sm border px-2.5 text-xs font-semibold transition-colors",
            listening
              ? "border-red-600 bg-red-600 text-white"
              : "border-border-strong bg-surface text-ink hover:border-ink"
          )}
        >
          {listening ? (
            <>
              <MicOff className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              Listening…
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5 text-accent-accessible" aria-hidden="true" />
              Voice Search
            </>
          )}
        </button>
      </div>
      {notice ? <p className="text-[11px] text-ink-muted">{notice}</p> : null}
    </div>
  );
}
