let audioContext;

export async function activateTransitionSound() {
    if (typeof window === "undefined" || typeof window.AudioContext !== "function") {
        throw new Error("The Web Audio API is not available in this browser.");
    }

    if (!audioContext || audioContext.state === "closed") {
        audioContext = new window.AudioContext();
    }

    await audioContext.resume();
}

export function playTransitionSound() {
    if (!audioContext || audioContext.state !== "running") {
        return;
    }

    [
        { frequency: 523.25, startOffset: 0, duration: 0.5 },
        { frequency: 659.25, startOffset: 0.24, duration: 0.5 },
        { frequency: 783.99, startOffset: 0.48, duration: 0.5 },
        { frequency: 1046.5, startOffset: 0.72, duration: 0.8 },
    ].forEach(({ frequency, startOffset, duration }) => {
        const startTime = audioContext.currentTime + startOffset;
        const endTime = startTime + duration;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "triangle";
        oscillator.frequency.setValueAtTime(frequency, startTime);
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.2, startTime + 0.03);
        gain.gain.setTargetAtTime(0.11, startTime + 0.05, 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(startTime);
        oscillator.stop(endTime + 0.01);
    });
}
