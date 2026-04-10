/* eslint-disable no-async-promise-executor */
import { useState, useRef, useEffect } from "react";
import RecordRTC, { StereoAudioRecorder, State } from "recordrtc";
import {
    consumeDemoApiQuotaRequest,
    getDemoQuotaReachedMessage,
} from "./demoApiQuota";
import { missingOpenAiApiKeyMessage, openAiApiKey } from "./env";
/* eslint-disable @typescript-eslint/no-explicit-any */
// import { useState, useRef } from "react";

// const isSafari = () =>
//     /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

export const handleSendToOpenAI = async (
    audioBlob: Blob,
    onFinish: (text: string) => void
) => {
    if (!openAiApiKey) {
        alert(missingOpenAiApiKeyMessage);
        return;
    }

    const quotaDecision = consumeDemoApiQuotaRequest();
    if (!quotaDecision.canRequest) {
        alert(getDemoQuotaReachedMessage(quotaDecision.quota.limit));
        return;
    }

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
                    Authorization: `Bearer ${openAiApiKey}`,
                },
                body: formData,
            }
        );
        const data = await response.json();
        if (!response.ok) {
            alert(
                data?.error?.message ??
                    `OpenAI request failed with status ${response.status}.`
            );
            return;
        }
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
    const startPromiseRef = useRef<Promise<void> | null>(null);

    const startRecording = async () => {
        console.log("start recording", startPromiseRef.current);
        // if (startPromiseRef.current !== null) await stopRecording();
        startPromiseRef.current = new Promise(async (resolve, reject) => {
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
                recorderRef.current.onStateChanged((state: State) => {
                    console.log("State:", state);
                });

                recorderRef.current.startRecording();
                recorderRef.current.microphone = microphone;
                setRecordingStatus("recording");
                setRecordingTime(0);
                resolve();
            } catch (error) {
                alert("Unable to access your microphone.");
                console.error(error);
                reject("Unable to access your microphone.");
            }
        });
    };

    const stopRecording = async (
        callBack?: (blob?: Blob, blobURL?: string) => void
    ) => {
        console.log("Stopping recording", startPromiseRef.current);
        if (startPromiseRef.current !== null) await startPromiseRef.current;
        recorderRef.current?.stopRecording((blobURL: string) => {
            console.log("Stopping recording cb");
            recorderRef.current.microphone.stop();
            setRecordingStatus("stopped");
            setRecordingTime(0);
            // const blob = recorderRef.current.getBlob();
            callBack?.(recorderRef.current.getBlob(), blobURL);
            setAudioURL(blobURL);
            console.log("Stopping recording cb", blobURL);

            startPromiseRef.current = null;
        });
        startPromiseRef.current = null;
    };

    const getBlob = (): Blob => {
        return recorderRef.current?.getBlob();
    };

    useEffect(() => {
        if (recordingStatus == "recording") {
            intervalRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 0.5);
                console.log("Recording time:", recordingTime);
            }, 500);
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
