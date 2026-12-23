import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import Clock from "../components/Clock";
import { useAuth } from "../context/AuthContext";
import { formatSecondsAsTime, parseTimeToSeconds } from "../utils/time";
import { activateTransitionSound } from "../utils/transitionSound";
import TodoPanel from "../components/todo/TodoPanel";

function Home() {
    const { isAuthenticated, loading: authLoading, logout, user } = useAuth();
    const [studyTime, setStudyTime] = useState("00:25:00");
    const [breakTime, setBreakTime] = useState("00:05:00");
    const [longBreakTime, setLongBreakTime] = useState("00:10:00");
    const [breakMode, setBreakMode] = useState("single");
    const [isLongBreakHovered, setIsLongBreakHovered] = useState(false);
    const [isLongBreakFocused, setIsLongBreakFocused] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [noOfCycles, setNoOfCycles] = useState(0);
    const [isStarted, setIsStarted] = useState(false);
    const [transitionSoundError, setTransitionSoundError] = useState("");
    const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
    const [isProfileMenuPinned, setIsProfileMenuPinned] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const profileMenuRef = useRef(null);
    const minimumLongBreakTime = formatSecondsAsTime(parseTimeToSeconds(breakTime) * 2);
    const showLongBreakDetails = isLongBreakHovered || isLongBreakFocused;

    function enableTransitionSound() {
        setTransitionSoundError("");
        void activateTransitionSound().catch((error) => {
            console.error("Unable to activate the timer transition sound.", error);
            setTransitionSoundError(
                "Transition sound is unavailable. The timer will continue without sound."
            );
        });
    }

    useEffect(() => {
        if (!isProfileMenuOpen) {
            return undefined;
        }

        function handlePointerDown(event) {
            if (!profileMenuRef.current?.contains(event.target)) {
                setIsProfileMenuOpen(false);
                setIsProfileMenuPinned(false);
            }
        }

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setIsProfileMenuOpen(false);
                setIsProfileMenuPinned(false);
            }
        }

        document.addEventListener("pointerdown", handlePointerDown);
        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("pointerdown", handlePointerDown);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isProfileMenuOpen]);

    async function handleLogout() {
        setIsLoggingOut(true);
        setLogoutError("");

        try {
            await logout();
            setIsProfileMenuOpen(false);
            setIsProfileMenuPinned(false);
        } catch (error) {
            setLogoutError(
                error instanceof Error
                    ? error.message
                    : "Unable to log out. Please try again."
            );
        } finally {
            setIsLoggingOut(false);
        }
    }

    function handleProfilePointerEnter(event) {
        if (event.pointerType === "mouse" || event.pointerType === "pen") {
            setLogoutError("");
            setIsProfileMenuOpen(true);
        }
    }

    function handleProfilePointerLeave(event) {
        if (
            (event.pointerType === "mouse" || event.pointerType === "pen")
            && !isProfileMenuPinned
        ) {
            setIsProfileMenuOpen(false);
        }
    }

    function handleProfileButtonClick() {
        setLogoutError("");

        if (isProfileMenuPinned) {
            setIsProfileMenuOpen(false);
            setIsProfileMenuPinned(false);
            return;
        }

        setIsProfileMenuOpen(true);
        setIsProfileMenuPinned(true);
    }

    function handleShortBreakChange(event) {
        const nextBreakTime = event.target.value;
        const minimumLongBreakSeconds = parseTimeToSeconds(nextBreakTime) * 2;
        setBreakTime(nextBreakTime);

        if (
            breakMode === "shortLong"
            && parseTimeToSeconds(longBreakTime) < minimumLongBreakSeconds
        ) {
            setLongBreakTime(formatSecondsAsTime(minimumLongBreakSeconds));
        }
    }

    function handleBreakModeChange(nextMode) {
        if (
            nextMode === "shortLong"
            && parseTimeToSeconds(longBreakTime) < parseTimeToSeconds(breakTime) * 2
        ) {
            setLongBreakTime(minimumLongBreakTime);
        }

        setBreakMode(nextMode);
    }

    function handleLongBreakBlur() {
        if (
            longBreakTime
            && parseTimeToSeconds(longBreakTime) < parseTimeToSeconds(breakTime) * 2
        ) {
            setLongBreakTime(minimumLongBreakTime);
        }
    }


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
                        {!authLoading && isAuthenticated ? (
                            <div
                                className="profile-menu"
                                ref={profileMenuRef}
                                onPointerEnter={handleProfilePointerEnter}
                                onPointerLeave={handleProfilePointerLeave}
                            >
                                <button
                                    className="profile-button"
                                    type="button"
                                    aria-label="Toggle profile menu"
                                    aria-expanded={isProfileMenuOpen}
                                    aria-controls="profile-menu-options"
                                    onClick={handleProfileButtonClick}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                                        <path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                    </svg>
                                </button>
                                {isProfileMenuOpen && (
                                    <div className="profile-menu-options" id="profile-menu-options">
                                        <div className="profile-menu-heading">
                                            <span className="profile-menu-avatar" aria-hidden="true">
                                                <svg viewBox="0 0 24 24" fill="none">
                                                    <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                                                    <path d="M5 20a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                </svg>
                                            </span>
                                            <span className="profile-menu-identity">
                                                <span className="profile-menu-caption">Signed in as</span>
                                                <span className="profile-menu-email" title={user?.email || "Your account"}>
                                                    {user?.email || "Your account"}
                                                </span>
                                            </span>
                                        </div>
                                        {logoutError && (
                                            <p className="profile-menu-error" role="alert">{logoutError}</p>
                                        )}
                                        <button
                                            className="profile-menu-logout"
                                            type="button"
                                            onClick={handleLogout}
                                            disabled={isLoggingOut}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                <path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                            {isLoggingOut ? "Logging out…" : "Log out"}
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : !authLoading ? (
                            <>
                                <Link className="topbar-login" to="/login">Log in</Link>
                                <Link className="topbar-signup" to="/signup">Sign up</Link>
                            </>
                        ) : null}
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
                                enableTransitionSound();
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

                            <div className="break-mode-row">
                                <span className="break-mode-label">Break schedule</span>
                                <div className="break-mode-switch" role="group" aria-label="Break schedule">
                                    <button
                                        className={breakMode === "single" ? "is-selected" : ""}
                                        type="button"
                                        aria-pressed={breakMode === "single"}
                                        disabled={isRunning}
                                        onClick={() => handleBreakModeChange("single")}
                                    >
                                        Single break
                                    </button>
                                    <button
                                        className={breakMode === "shortLong" ? "is-selected" : ""}
                                        type="button"
                                        aria-pressed={breakMode === "shortLong"}
                                        disabled={isRunning}
                                        onClick={() => handleBreakModeChange("shortLong")}
                                    >
                                        Short + long
                                    </button>
                                </div>
                            </div>
                            <div className={`time-fields ${breakMode === "shortLong" ? "short-long-mode" : ""}`}>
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
                                        {breakMode === "single" ? "Break" : "Short break"}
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
                                        onChange={handleShortBreakChange}
                                    />
                                </label>
                                {breakMode === "shortLong" && (
                                    <label
                                        className="field long-break-field"
                                        htmlFor="long-break-time"
                                        onMouseEnter={() => setIsLongBreakHovered(true)}
                                        onMouseLeave={() => setIsLongBreakHovered(false)}
                                        onFocus={() => setIsLongBreakFocused(true)}
                                        onBlur={() => {
                                            setIsLongBreakFocused(false);
                                            handleLongBreakBlur();
                                        }}
                                    >
                                        <span className="field-label">
                                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                                <path d="M7 18c-2-1.5-3-3.5-3-6a8 8 0 0 1 16 0c0 2.5-1 4.5-3 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                <path d="M8 18h8M9 22h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                            </svg>
                                            Long break
                                        </span>
                                        <input
                                            className="time-input [&::-webkit-calendar-picker-indicator]:hidden"
                                            type="time"
                                            id="long-break-time"
                                            min={minimumLongBreakTime}
                                            required
                                            disabled={isRunning}
                                            value={longBreakTime}
                                            step="1"
                                            onChange={(event) => setLongBreakTime(event.target.value)}
                                            aria-describedby={showLongBreakDetails ? "long-break-help" : undefined}
                                        />
                                        {showLongBreakDetails && (
                                            <span className="field-note" id="long-break-help">
                                                Long break must be at least 2× the short break
                                            </span>
                                        )}
                                    </label>
                                )}
                            </div>

                            {breakMode === "shortLong"
                                && parseTimeToSeconds(studyTime) >= 3600
                                && (
                                    <p className="break-schedule-description">
                                        For focus sessions of one hour or more: two short breaks, then one long break.
                                    </p>
                                )}

                            <button className="start-button" type="submit" disabled={isRunning} >
                                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path d="m9 7 8 5-8 5V7Z" fill="currentColor" />
                                </svg>
                                {isRunning ? "Session in progress" : "Start focus session"}
                            </button>
                            {transitionSoundError && (
                                <p className="phase-sound-error" role="alert">
                                    {transitionSoundError}
                                </p>
                            )}
                        </form>
                    </section>

                    <Clock
                        key={`${studyTime}-${breakTime}-${longBreakTime}-${breakMode}`}
                        studyTime={studyTime}
                        breakTime={breakTime}
                        longBreakTime={longBreakTime}
                        breakMode={breakMode}
                        isRunning={isRunning}
                        setIsRunning={setIsRunning}
                        noOfCycles={noOfCycles}
                        setNoOfCycles={setNoOfCycles}
                        isStarted={isStarted}
                        setIsStarted={setIsStarted}
                        enableTransitionSound={enableTransitionSound}
                    />
                </div>
                {!authLoading && isAuthenticated && <TodoPanel />}
            </div>
        </main>
    );
}

export default Home