import { useEffect, useRef, useState } from "react";
import { formatSecondsAsTime, parseTimeToSeconds } from "../utils/time";
import { playTransitionSound } from "../utils/transitionSound";

export default function Clock({
    studyTime,
    breakTime,
    longBreakTime = breakTime,
    breakMode = "single",
    isRunning,
    setIsRunning,
    noOfCycles,
    setNoOfCycles,
    isStarted,
    setIsStarted,
    enableTransitionSound,
}) {
    const [phase, setPhase] = useState("focus");
    const [shortBreaksCompleted, setShortBreaksCompleted] = useState(0);
    const [remainingSeconds, setRemainingSeconds] = useState(() => parseTimeToSeconds(studyTime));
    const timerState = useRef({ phase, remainingSeconds, shortBreaksCompleted });
    const shortBreaksBeforeLong = parseTimeToSeconds(studyTime) < 3600 ? 3 : 2;

    useEffect(() => {
        timerState.current = { phase, remainingSeconds, shortBreaksCompleted };
    }, [phase, remainingSeconds, shortBreaksCompleted]);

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
                playTransitionSound();
                const nextPhase = breakMode === "single"
                    ? "break"
                    : current.shortBreaksCompleted < shortBreaksBeforeLong
                        ? "shortBreak"
                        : "longBreak";
                const nextSeconds = nextPhase === "longBreak"
                    ? parseTimeToSeconds(longBreakTime)
                    : parseTimeToSeconds(breakTime);
                timerState.current = { ...current, phase: nextPhase, remainingSeconds: nextSeconds };
                setPhase(nextPhase);
                setRemainingSeconds(nextSeconds);
            } else {
                playTransitionSound();
                const nextSeconds = parseTimeToSeconds(studyTime);
                const nextShortBreaksCompleted = breakMode === "single"
                    ? current.shortBreaksCompleted
                    : current.phase === "shortBreak"
                        ? current.shortBreaksCompleted + 1
                        : current.phase === "longBreak"
                            ? 0
                            : current.shortBreaksCompleted;
                timerState.current = {
                    phase: "focus",
                    remainingSeconds: nextSeconds,
                    shortBreaksCompleted: nextShortBreaksCompleted
                };
                setPhase("focus");
                setRemainingSeconds(nextSeconds);
                setShortBreaksCompleted(nextShortBreaksCompleted);
                setNoOfCycles((cycles) => cycles + 1);
            }
        }, 1000);
        return () => window.clearInterval(intervalId);
    }, [isRunning, studyTime, breakTime, longBreakTime, breakMode, shortBreaksBeforeLong, setNoOfCycles]);

    function endSession() {
        setIsRunning(false);
        setIsStarted(false);
        setPhase("focus");
        setShortBreaksCompleted(0);
        setRemainingSeconds(parseTimeToSeconds(studyTime));
        timerState.current = {
            phase: "focus",
            remainingSeconds: parseTimeToSeconds(studyTime),
            shortBreaksCompleted: 0
        };
        setNoOfCycles(0);
    }

    const isFocus = phase === "focus";
    const isLongBreak = phase === "longBreak";
    const isBreak = !isFocus;
    const phaseDuration = isFocus
        ? parseTimeToSeconds(studyTime)
        : isLongBreak
            ? parseTimeToSeconds(longBreakTime)
            : parseTimeToSeconds(breakTime);
    const progress = Math.max(0, Math.min(1, remainingSeconds / phaseDuration));
    const progressDegrees = progress * 360;

    return (
        <section className="timer-card" aria-label="Pomodoro timer">
            <div className="timer-topline">
                <div className={`phase ${isBreak ? "break" : ""}`}>
                    <span className="phase-dot" aria-hidden="true" />
                    {isFocus
                        ? "Focus session"
                        : isLongBreak
                            ? "Long break"
                            : phase === "shortBreak"
                                ? "Short break"
                                : "Break time"}
                </div>
                <span className="cycle-count" aria-live="polite">
                    {noOfCycles} {noOfCycles === 1 ? "cycle" : "cycles"} completed
                </span>
            </div>

            <div
                className={`timer-ring ${isBreak ? "break" : ""}`}
                style={{ "--progress": `${progressDegrees}deg` }}
            >
                <div className="timer-ring-inner">
                    <p
                        className="timer-time"
                        role="timer"
                        aria-live="off"
                    >
                        {formatSecondsAsTime(remainingSeconds)}
                    </p>
                    <span className="timer-caption">
                        {isRunning ? "In progress" : "Ready when you are"}
                    </span>
                </div>
            </div>

            <div className="timer-actions">
                <button
                    className="timer-button primary"
                    disabled={!isStarted}
                    onClick={() => {
                        if (isRunning) {
                            setIsRunning(false);
                            return;
                        }

                        enableTransitionSound();
                        setIsRunning(true);
                    }}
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
                    className="timer-button secondary end-session-button"
                    disabled={!isStarted}
                    onClick={endSession}
                    type="button"
                    aria-label="End session"
                    title="End session"
                >
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
                    </svg>
                </button>
            </div>
        </section>
    );
}
