import { useState, useRef } from "react";

export const handleSendToOpenAI = async (
    audioBlob: Blob,
    onFinish: (text: string) => void
) => {
    const formData = new FormData();
    formData.append("file", audioBlob, "audio.wav");
    formData.append("model", "whisper-1");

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

export const useRecorder = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioURL, setAudioURL] = useState<string>("");
    const audioChunksRef = useRef<Blob[]>([]);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const startRecording = async (onFinish?: (b: Blob) => Promise<void>) => {
        try {
            setAudioURL("");
            setAudioBlob(null);
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;

            mediaRecorder.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(audioChunksRef.current, {
                    type: "audio/wav",
                });
                audioChunksRef.current = [];
                setAudioBlob(blob);
                setAudioURL(URL.createObjectURL(blob));
                onFinish?.(blob);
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
