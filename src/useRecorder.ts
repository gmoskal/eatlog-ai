import { useState, useRef, useEffect } from "react";
import RecordRTC, { StereoAudioRecorder, State } from "recordrtc";
/* eslint-disable @typescript-eslint/no-explicit-any */
// import { useState, useRef } from "react";

// const isSafari = () =>
//     /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

export const handleSendToOpenAI = async (
    audioBlob: Blob,
    onFinish: (text: string) => void
) => {
    const formData = new FormData();
    formData.append("file", audioBlob, "audio.mp4");
    formData.append("model", "whisper-1");
    // formData.append("language", "pl");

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

export const useRecorderDesktop = (p: { onText: (v: string) => void }) => {
    const [recordingTime, setRecordingTime] = useState(0);
    const [recordingStatus, setRecordingStatus] = useState<State>();
    const [audioURL, setAudioURL] = useState<string>("");

    const intervalRef = useRef<any>(null);
    const recorderRef = useRef<any>(null);

    const startRecording = async () => {
        try {
            const microphone = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    sampleRate: 44100,
                },
            });
            recorderRef.current = new RecordRTC(microphone, {
                type: "audio",
                recorderType: StereoAudioRecorder,
                desiredSampRate: 16000,
                disableLogs: true,
            });

            recorderRef.current.startRecording();
            recorderRef.current.microphone = microphone;
            setRecordingStatus("recording");
        } catch (error) {
            alert("Unable to access your microphone.");
            console.error(error);
        }
    };

    const stopRecording = (
        callBack: (blob?: Blob, blobURL?: string) => void
    ) => {
        recorderRef.current?.stopRecording((blobURL: string) => {
            recorderRef.current.microphone.stop();
            setRecordingStatus("stopped");
            setRecordingTime(0);
            // const blob = recorderRef.current.getBlob();
            callBack(recorderRef.current.getBlob(), blobURL);
            setAudioURL(blobURL);
        });
    };

    const getBlob = (): Blob => {
        return recorderRef.current?.getBlob();
    };

    useEffect(() => {
        if (recordingStatus == "recording") {
            intervalRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 1);
            }, 1000);
        }

        if (!recordingStatus || recordingStatus == "stopped") {
            clearInterval(intervalRef.current!);
        }

        return () => clearInterval(intervalRef.current!);
    }, [recordingStatus]);
    const textToSpeech = (text: string) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "pl-PL";
        utterance.rate = 1.3;
        window.speechSynthesis.speak(utterance);
    };
    return {
        recordingStatus,
        recordingTime,
        // stopRecording,
        getBlob,

        isRecording: recordingStatus === "recording",
        startRecording,
        audioURL,
        stopRecording: () =>
            stopRecording((blob) => blob && handleSendToOpenAI(blob, p.onText)),
        textToSpeech,
    };
};
// export const useRecorderDesktop = (p: { onText: (v: string) => void }) => {
// const [isRecording, setIsRecording] = useState(false);
// const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
// const [audioURL, setAudioURL] = useState<string>("");
// const audioChunksRef = useRef<Blob[]>([]);
// const mediaRecorderRef = useRef<MediaRecorder | null>(null);
// const audioStreamRef = useRef<MediaStream | null>(null);
// const startRecording = async (onFinish?: (b: Blob) => Promise<void>) => {
//     try {
//         setAudioURL("");
//         setAudioBlob(null);
//         await navigator.mediaDevices.getUserMedia({
//             audio: {
//                 echoCancellation: true,
//                 noiseSuppression: true,
//                 sampleRate: 44100,
//             },
//         });
//         // Pobieramy stream – możesz również dodać tutaj constraints
//         const stream = await navigator.mediaDevices.getUserMedia({
//             audio: true,
//         });
//         audioStreamRef.current = stream;
//         // Wybieramy MIME type w zależności od wsparcia
//         let mimeType = "";
//         if (MediaRecorder.isTypeSupported("audio/mp4")) {
//             mimeType = "audio/mp4";
//         } else if (MediaRecorder.isTypeSupported("audio/webm")) {
//             mimeType = "audio/webm";
//         }
//         const options = mimeType ? { mimeType } : undefined;
//         const mediaRecorder = new MediaRecorder(stream, options);
//         mediaRecorderRef.current = mediaRecorder;
//         mediaRecorder.ondataavailable = (event) => {
//             audioChunksRef.current.push(event.data);
//         };
//         mediaRecorder.onstop = () => {
//             // Wymuś wysłanie ostatniej porcji danych
//             try {
//                 mediaRecorder.requestData();
//             } catch (e) {
//                 console.warn("requestData failed", e);
//             }
//             const blobOptions = mimeType ? { type: mimeType } : undefined;
//             // Ustal opóźnienie: dłuższe dla Safari, krótsze dla innych
//             const delay = isSafari() ? 500 : 100;
//             setTimeout(() => {
//                 const blob = new Blob(audioChunksRef.current, blobOptions);
//                 audioChunksRef.current = [];
//                 setAudioBlob(blob);
//                 setAudioURL(URL.createObjectURL(blob));
//                 onFinish?.(blob);
//                 // Zatrzymaj wszystkie tracki w strumieniu
//                 if (audioStreamRef.current) {
//                     audioStreamRef.current
//                         .getTracks()
//                         .forEach((track) => track.stop());
//                     audioStreamRef.current = null;
//                 }
//             }, delay);
//         };
//         mediaRecorder.start();
//         setIsRecording(true);
//     } catch (err) {
//         console.error("Microphone access denied:", err);
//     }
// };
// const stopRecording = () => {
//     if (
//         mediaRecorderRef.current &&
//         mediaRecorderRef.current.state !== "inactive"
//     ) {
//         mediaRecorderRef.current.stop();
//     }
//     setIsRecording(false);
//     // Nie zatrzymujemy tracków tutaj – to nastąpi w onstop po opóźnieniu.
// };
// const speechToText = async (cb: (text: string) => void) =>
//     startRecording((blob) => handleSendToOpenAI(blob, cb));
//};
