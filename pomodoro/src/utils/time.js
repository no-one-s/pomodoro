export function parseTimeToSeconds(time) {
    const [hours = 0, minutes = 0, seconds = 0] = time
        .split(":")
        .map((part) => Number(part) || 0);

    return Math.max(1, hours * 3600 + minutes * 60 + seconds);
}

export function formatSecondsAsTime(totalSeconds) {
    const safeSeconds = Math.max(0, Math.floor(totalSeconds));
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor(safeSeconds / 60 % 60);
    const seconds = safeSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
