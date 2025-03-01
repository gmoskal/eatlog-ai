import { useState, useRef } from "react";

export const handleSendToOpenAI = async (
    audioBlob: Blob,
    onFinish: (text: string) => void
) => {
    const formData = new FormData();
    // Użyj odpowiedniej nazwy pliku – przyjmijmy, że dla Safari wybieramy mp4
    formData.append("file", audioBlob, "audio.mp4");
    formData.append("model", "whisper-1");
    formData.append("language", "pl");

    try {
        const response = await fetch(
            "https://api.openai.com/v1/audio/transcriptions",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${
                        import.meta.env.VITE_OPENAI_API_KEY
                    }`,
                },
                body: formData,
            }
        );
        const data = await response.json();
        onFinish(data.text);
    } catch (error) {
        console.error("Error sending to OpenAI:", error);
    }
};

export const useRecorderDesktop = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioURL, setAudioURL] = useState<string>("");
    const audioChunksRef = useRef<Blob[]>([]);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioStreamRef = useRef<MediaStream | null>(null);

    const startRecording = async (onFinish?: (b: Blob) => Promise<void>) => {
        try {
            setAudioURL("");
            setAudioBlob(null);
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            audioStreamRef.current = stream;

            // Wybieramy MIME type zależnie od tego, co obsługuje przeglądarka.
            let mimeType = "";
            if (MediaRecorder.isTypeSupported("audio/mp4")) {
                mimeType = "audio/mp4";
            } else if (MediaRecorder.isTypeSupported("audio/webm")) {
                mimeType = "audio/webm";
            }
            // Opcjonalnie – jeśli nie znaleziono, nie ustawiamy typu
            const options = mimeType ? { mimeType } : undefined;

            const mediaRecorder = new MediaRecorder(stream, options);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = () => {
                // Dla konstruktora Blob używamy właściwości 'type'
                const blobOptions = mimeType ? { type: mimeType } : undefined;
                const blob = new Blob(audioChunksRef.current, blobOptions);
                audioChunksRef.current = [];
                setAudioBlob(blob);
                setAudioURL(URL.createObjectURL(blob));
                onFinish?.(blob);

                audioStreamRef.current
                    ?.getTracks()
                    .forEach((track) => track.stop());
                audioStreamRef.current = null;
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (err) {
            console.error("Microphone access denied:", err);
        }
    };

    const stopRecording = () => {
        mediaRecorderRef.current?.stop();
        setIsRecording(false);
    };

    const speechToText = async (cb: (text: string) => void) =>
        startRecording((blob) => handleSendToOpenAI(blob, cb));

    const textToSpeech = (text: string) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "pl-PL";
        utterance.rate = 1.3;
        window.speechSynthesis.speak(utterance);
    };

    return {
        isRecording,
        audioBlob,
        audioURL,
        startRecording,
        stopRecording,
        speechToText,
        textToSpeech,
    };
};

export const useRecorder = () => {
    const u = useRecorderDesktop();
    const [isRecording, setIsRecording] = useState(false);
    const [audioURL, setAudioURL] = useState<string>("");
    const audioContextRef = useRef<AudioContext | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const audioDataRef = useRef<Float32Array[]>([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            mediaStreamRef.current = stream;

            const audioContext = new AudioContext();
            audioContextRef.current = audioContext;
            const source = audioContext.createMediaStreamSource(stream);
            sourceRef.current = source;

            // Zwiększamy rozmiar bufora – spróbuj 8192 zamiast 4096
            const bufferSize = 8192;
            const processor = audioContext.createScriptProcessor(
                bufferSize,
                1,
                1
            );
            processorRef.current = processor;
            audioDataRef.current = [];

            processor.onaudioprocess = (event: AudioProcessingEvent) => {
                const inputData = event.inputBuffer.getChannelData(0);
                // Tworzymy kopię danych
                audioDataRef.current.push(new Float32Array(inputData));
            };

            // Łączymy źródło -> processor -> wyjście, aby processor działał
            source.connect(processor);
            processor.connect(audioContext.destination);

            setIsRecording(true);
        } catch (err) {
            console.error("Microphone access denied:", err);
        }
    };

    const stopRecording = async () => {
        if (processorRef.current) {
            processorRef.current.disconnect();
        }
        if (sourceRef.current) {
            sourceRef.current.disconnect();
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        }

        // Dodajemy krótkie opóźnienie, aby upewnić się, że ostatnie próbki zostaną zebrane
        await new Promise((resolve) => setTimeout(resolve, 100));

        const mergedBuffer = mergeBuffers(audioDataRef.current);
        const sampleRate = audioContextRef.current?.sampleRate || 44100;
        const wavBlob = encodeWAV(mergedBuffer, sampleRate);
        setAudioURL(URL.createObjectURL(wavBlob));
        setIsRecording(false);

        // Czyszczenie
        audioDataRef.current = [];
        processorRef.current = null;
        sourceRef.current = null;
        if (audioContextRef.current) {
            await audioContextRef.current.close();
            audioContextRef.current = null;
        }
    };

    return {
        isRecording,
        audioURL,
        startRecording,
        stopRecording,
        speechToText: u.speechToText,
        textToSpeech: u.textToSpeech,
    };
};

// Łączy tablice Float32Array w jedną
function mergeBuffers(buffers: Float32Array[]): Float32Array {
    const totalLength = buffers.reduce((sum, buffer) => sum + buffer.length, 0);
    const result = new Float32Array(totalLength);
    let offset = 0;
    buffers.forEach((buffer) => {
        result.set(buffer, offset);
        offset += buffer.length;
    });
    return result;
}

// Enkoduje próbki do formatu WAV i zwraca Blob
function encodeWAV(samples: Float32Array, sampleRate: number): Blob {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    writeString(view, 0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeString(view, 8, "WAVE");
    writeString(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, "data");
    view.setUint32(40, samples.length * 2, true);

    floatTo16BitPCM(view, 44, samples);
    return new Blob([view], { type: "audio/wav" });
}

function floatTo16BitPCM(
    output: DataView,
    offset: number,
    input: Float32Array
) {
    for (let i = 0; i < input.length; i++, offset += 2) {
        let s = Math.max(-1, Math.min(1, input[i]));
        s = s < 0 ? s * 0x8000 : s * 0x7fff;
        output.setInt16(offset, s, true);
    }
}

function writeString(view: DataView, offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
    }
}
