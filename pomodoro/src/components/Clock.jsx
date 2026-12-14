import { useEffect, useRef, useState } from "react";

function toSeconds(time) {
    const [hours, minutes, seconds] = time.split(":").map(Number);
    return Math.max(1, hours * 3600 + minutes * 60 + seconds);
}

function formatTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds/60 % 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function Clock({
    studyTime,
    breakTime,
    isRunning,
    setIsRunning,
    noOfCycles,
    setNoOfCycles,
}) {
    const [phase, setPhase] = useState("focus");
    const [remainingSeconds, setRemainingSeconds] = useState(() => toSeconds(studyTime));
    const timerState = useRef({ phase, remainingSeconds });

    useEffect(() => {
        timerState.current = { phase, remainingSeconds };
    }, [phase, remainingSeconds]);

    useEffect(() => {
        if (!isRunning) {
            return undefined;
        }

        const intervalId = window.setInterval(() => {
            const current = timerState.current;

            if (current.remainingSeconds > 1) {
                const nextSeconds = current.remainingSeconds - 1;
                timerState.current = { ...current, remainingSeconds: nextSeconds };
                setRemainingSeconds(nextSeconds);
                return;
            }

            if (current.phase === "focus") {
                const nextSeconds = toSeconds(breakTime);
                timerState.current = { phase: "break", remainingSeconds: nextSeconds };
                setPhase("break");
                setRemainingSeconds(nextSeconds);
            } else {
                const nextSeconds = toSeconds(studyTime);
                timerState.current = { phase: "focus", remainingSeconds: nextSeconds };
                setPhase("focus");
                setRemainingSeconds(nextSeconds);
                setNoOfCycles((cycles) => cycles + 1);
            }
        }, 1000);
        return () => window.clearInterval(intervalId);
    }, [isRunning, studyTime, breakTime, setNoOfCycles]);

    function resetClock() {
        setIsRunning(false);
        setPhase("focus");
        setRemainingSeconds(toSeconds(studyTime));
        timerState.current = { phase: "focus", remainingSeconds: toSeconds(studyTime) };
        setNoOfCycles(0);
    }

    const isFocus = phase === "focus";
    const phaseDuration = toSeconds(isFocus ? studyTime : breakTime);
    const progress = Math.max(0, Math.min(1, remainingSeconds / phaseDuration));
    const progressDegrees = progress * 360;

    return (
        <section className="timer-card" aria-label="Pomodoro timer">
            <div className="timer-topline">
                <div className={`phase ${isFocus ? "" : "break"}`}>
                    <span className="phase-dot" aria-hidden="true" />
                    {isFocus ? "Focus session" : "Break time"}
                </div>
                <span className="cycle-count" aria-live="polite">
                    {noOfCycles} {noOfCycles === 1 ? "cycle" : "cycles"} completed
                </span>
            </div>

            <div
                className={`timer-ring ${isFocus ? "" : "break"}`}
                style={{ "--progress": `${progressDegrees}deg` }}
            >
                <div className="timer-ring-inner">
                    <p
                        className="timer-time"
                        role="timer"
                        aria-live="off"
                    >
                        {formatTime(remainingSeconds)}
                    </p>
                    <span className="timer-caption">
                        {isRunning ? "In progress" : "Ready when you are"}
                    </span>
                </div>
            </div>

            <div className="timer-actions">
                <button
                    className="timer-button primary"
                    onClick={() => setIsRunning(!isRunning)}
                    type="button"
                >
                    {isRunning ? (
                        <>
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="M8 7v10M16 7v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                            </svg>
                            Pause
                        </>
                    ) : (
                        <>
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path d="m9 7 8 5-8 5V7Z" fill="currentColor" />
                            </svg>
                            Resume
                        </>
                    )}
                </button>
                <button
                    className="timer-button secondary"
                    onClick={resetClock}
                    type="button"
                    aria-label="Reset timer"
                    title="Reset timer"
                >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M5 8a8 8 0 1 1-1 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        <path d="M5 4v4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </button>
            </div>
        </section>
    );
}
