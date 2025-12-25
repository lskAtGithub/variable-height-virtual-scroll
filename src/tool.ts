export const getRandomNumber = function (min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export const getRoundContent = function (content: string, round: number): string {
    return content.padEnd(round, content)
}
