"use client";

import React, { useState, useRef } from "react";
import { blobToWavBase64 } from "../lib/wavEncoder";

const LABELS = {
    hi: { idle: "बोलकर भरें", recording: "सुन रहे हैं...", busy: "समझ रहे हैं...", err: "सुन नहीं पाए, फिर कोशिश करें" },
    hne: { idle: "बोलके भरव", recording: "सुनत हन...", busy: "समझत हन...", err: "सुने नई गइस, फेर बोलव" },
    mr: { idle: "बोलून भरा", recording: "ऐकत आहोत...", busy: "समजून घेत आहोत...", err: "ऐकू आले नाही, पुन्हा प्रयत्न करा" },
    ta: { idle: "பேசவும்", recording: "கேட்கிறோம்...", busy: "புரிந்துகொள்கிறோம்...", err: "கேட்கவில்லை, மீண்டும் முயற்சிக்கவும்" },
    en: { idle: "Tap & Speak", recording: "Listening...", busy: "Understanding...", err: "Didn't hear that, try again" },
};

/**
 * Large, icon-first mic button for low-literacy/first-time users — the
 * tap target and icon size carry the meaning, text is a secondary label
 * underneath, not the primary cue. Records -> Bhashini ASR -> Groq field
 * extraction -> onResult(values) with keys matching the `fields` schema.
 */
export default function VoiceInputButton({ fields, language = "hi", onResult, onTranscript, size = "large" }) {
    const [state, setState] = useState("idle"); // idle | recording | busy | error
    const mediaRecorderRef = useRef(null);
    const recognitionRef = useRef(null);
    const browserTranscriptRef = useRef("");
    const chunksRef = useRef([]);
    const maxTimerRef = useRef(null);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    const t = LABELS[language] || LABELS.hi;

    const startRecording = async () => {
        try {
            browserTranscriptRef.current = "";

            // Initialize browser Web Speech API concurrently as resilient fallback
            const SpeechRec = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
            if (SpeechRec) {
                try {
                    const recognition = new SpeechRec();
                    recognition.continuous = true;
                    recognition.interimResults = true;
                    const langMap = { hi: "hi-IN", hne: "hi-IN", mr: "mr-IN", ta: "ta-IN", en: "en-IN" };
                    recognition.lang = langMap[language] || "hi-IN";
                    recognition.onresult = (event) => {
                        let text = "";
                        for (let i = 0; i < event.results.length; ++i) {
                            text += event.results[i][0].transcript + " ";
                        }
                        if (text.trim()) {
                            browserTranscriptRef.current = text.trim();
                        }
                    };
                    recognition.onerror = () => {};
                    recognition.start();
                    recognitionRef.current = recognition;
                } catch (e) {
                    console.debug("Web Speech API not started:", e);
                }
            }

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Use a format this browser can actually record: Chrome/Firefox do WebM, Safari
            // only does MP4. Forcing "audio/webm" made recording fail outright on iPhones.
            const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(
                (m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)
            );
            const recorder = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
            chunksRef.current = [];
            recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
            recorder.onstop = () => handleRecordingComplete(stream, recorder.mimeType || mime || "audio/webm");
            recorder.start();
            mediaRecorderRef.current = recorder;
            // Safety cap: a spoken form answer never needs more than 30 seconds.
            maxTimerRef.current = setTimeout(() => {
                if (recorder.state === "recording") recorder.stop();
            }, 30000);
            setState("recording");
        } catch (e) {
            console.error("Microphone access failed:", e);
            setState("error");
            setTimeout(() => setState("idle"), 2500);
        }
    };

    const stopRecording = () => {
        clearTimeout(maxTimerRef.current);
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch (e) {}
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") mediaRecorderRef.current.stop();
    };

    const handleRecordingComplete = async (stream, mimeType) => {
        clearTimeout(maxTimerRef.current);
        stream.getTracks().forEach((tr) => tr.stop());
        if (recognitionRef.current) {
            try { recognitionRef.current.stop(); } catch (e) {}
        }
        setState("busy");
        try {
            let finalTranscript = "";

            // Attempt 1: Bhashini Indic ASR pipeline
            try {
                const blob = new Blob(chunksRef.current, { type: mimeType });
                if (blob.size >= 1000) {
                    const base64Audio = await blobToWavBase64(blob, 16000);
                    const transcribeRes = await fetch(`${apiUrl}/api/voice/transcribe`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ audio_base64: base64Audio, language }),
                    });
                    if (transcribeRes.ok) {
                        const transcribeData = await transcribeRes.json();
                        if (transcribeData.available && transcribeData.transcript) {
                            finalTranscript = transcribeData.transcript;
                        }
                    }
                }
            } catch (asrErr) {
                console.debug("Bhashini ASR unavailable, falling back to browser transcript:", asrErr);
            }

            // Attempt 2: Fall back to Web Speech API transcript if Bhashini didn't return text
            if (!finalTranscript && browserTranscriptRef.current) {
                finalTranscript = browserTranscriptRef.current.trim();
            }

            if (!finalTranscript) {
                throw new Error("No speech heard, please try again");
            }

            if (onTranscript) onTranscript(finalTranscript);

            // Step 2: Groq structured field intent extraction
            const parseRes = await fetch(`${apiUrl}/api/voice/parse-intent`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ transcript: finalTranscript, fields, language }),
            });
            const parseData = await parseRes.json();
            if (!parseData.available || !parseData.values) {
                throw new Error(parseData.message || "Could not extract fields");
            }

            onResult(parseData.values);
            setState("idle");
        } catch (e) {
            console.warn("Voice input notice:", e.message);
            setState("error");
            setTimeout(() => setState("idle"), 2500);
        }
    };

    const dim = size === "large" ? "w-20 h-20" : "w-12 h-12";
    const iconSize = size === "large" ? "text-[36px]" : "text-[22px]";

    const colorClasses =
        state === "recording"
            ? "bg-[#ba1a1a] animate-pulse"
            : state === "busy"
                ? "bg-[#845400] opacity-80 cursor-wait"
                : state === "error"
                    ? "bg-[#ba1a1a]/70"
                    : "bg-[#845400] hover:bg-[#6b4400] active:scale-95";

    const icon = state === "recording" ? "stop" : state === "busy" ? "hourglass_empty" : state === "error" ? "mic_off" : "mic";

    return (
        <div className="flex flex-col items-center gap-2">
            <button
                type="button"
                aria-label={t.idle}
                onClick={state === "recording" ? stopRecording : state === "idle" || state === "error" ? startRecording : undefined}
                disabled={state === "busy"}
                className={`${dim} rounded-full flex items-center justify-center text-white shadow-lg border-4 border-white transition-all ${colorClasses}`}
            >
                <span className={`material-symbols-outlined ${iconSize}`}>{icon}</span>
            </button>
            <span className="text-sm font-bold text-[#514536] text-center">
                {state === "error" ? t.err : state === "recording" ? t.recording : state === "busy" ? t.busy : t.idle}
            </span>
        </div>
    );
}
