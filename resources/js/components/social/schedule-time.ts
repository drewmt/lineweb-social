export function localTime(date: Date) {
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}

export function localInstants(value: string) {
    const date = new Date(value);

    if (!Number.isFinite(date.getTime()) || localTime(date) !== value) {
        return [];
    }

    // Date chooses the first occurrence of a repeated minute. Check the
    // offset after the change, then verify the wall time still matches.
    const tomorrow = new Date(date.getTime() + 86400000);
    const shift = tomorrow.getTimezoneOffset() - date.getTimezoneOffset();
    const later = new Date(date.getTime() + shift * 60000);

    return shift > 0 && localTime(later) === value ? [date, later] : [date];
}
