import { useState } from "react";
import { Link } from "react-router";
import Clock from "../components/Clock";

function Home() {
    const [studyTime, setStudyTime] = useState("00:25:00");
    const [breakTime, setBreakTime] = useState("00:05:00");
    const [isRunning, setIsRunning] = useState(false);
    const [noOfCycles, setNoOfCycles] = useState(0);
    const [isStarted, setIsStarted] = useState(false);   


    return (
        <main className="app-shell">
            <div className="dashboard">
                <header className="topbar">
                    <div className="brand">
                        <span className="brand-mark" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="M12 3v3M6.3 5.3l2.1 2.1M17.7 5.3l-2.1 2.1M12 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                <path d="M12 11v4l2.5 1.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                        Pomodoro
                    </div>
                    <div className="topbar-note">
                        <span className="status-dot" aria-hidden="true" />
                        Your focus space
                    </div>
                    <nav className="topbar-auth" aria-label="Account">
                        <Link className="topbar-login" to="/login">Log in</Link>
                        <Link className="topbar-signup" to="/signup">Sign up</Link>
                    </nav>
                </header>

                <div className="hero">
                    <section className="intro" aria-labelledby="page-title">
                        <p className="eyebrow">Make time feel intentional</p>
                        <h1 id="page-title">Focus deeply.<br /><span>Rest fully.</span></h1>
                        <p className="intro-copy">
                            A calm, simple timer for your best work. Set your rhythm,
                            start a session, and let the rest fade away.
                        </p>

                        <form
                            className="setup-card"
                            onSubmit={(event) => {
                                event.preventDefault();
                                setIsRunning(true);
                                setIsStarted(true);
                            }}
                        >
                            <div className="setup-heading">
                                <div>
                                    <h2>Set your rhythm</h2>
                                    <p>Choose how long you want to focus and rest.</p>
                                </div>
                                <span className="setup-badge">Custom timer</span>
                            </div>

                            <div className="time-fields">
                                <label className="field" htmlFor="study-time">
                                    <span className="field-label">
                                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
                                            <path d="M12 8v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                        Focus
                                    </span>
                                    <input
                                        className="time-input [&::-webkit-calendar-picker-indicator]:hidden"
                                        type="time"
                                        id="study-time"
                                        min="00:10:00"
                                        max="02:30:00"
                                        required
                                        disabled={isRunning}
                                        value={studyTime}
                                        step="10"
                                        onChange={(event) => setStudyTime(event.target.value)}
                                    />
                                </label>

                                <label className="field" htmlFor="break-time">
                                    <span className="field-label">
                                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                            <path d="M7 18c-2-1.5-3-3.5-3-6a8 8 0 0 1 16 0c0 2.5-1 4.5-3 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                            <path d="M8 18h8M9 22h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                        </svg>
                                        Break
                                    </span>
                                    <input
                                        className="time-input [&::-webkit-calendar-picker-indicator]:hidden"
                                        type="time"
                                        id="break-time"
                                        min="00:00:00"
                                        max={studyTime}
                                        required
                                        disabled={isRunning}
                                        value={breakTime}
                                        step="10"
                                        onChange={(event) => setBreakTime(event.target.value)}
                                    />
                                </label>
                            </div>

                            <button className="start-button" type="submit" disabled={isRunning} >
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="m9 7 8 5-8 5V7Z" fill="currentColor" />
                                </svg>
                                {isRunning ? "Session in progress" : "Start focus session"}
                            </button>
                        </form>
                    </section>

                    <Clock
                        key={`${studyTime}-${breakTime}`}
                        studyTime={studyTime}
                        breakTime={breakTime}
                        isRunning={isRunning}
                        setIsRunning={setIsRunning}
                        noOfCycles={noOfCycles}
                        setNoOfCycles={setNoOfCycles}
                        isStarted={isStarted}
                        setIsStarted={setIsStarted}
                    />
                </div>
            </div>
        </main>
    );
}

export default Home