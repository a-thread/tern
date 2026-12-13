/** A name's first letter for an avatar; spreading keeps an emoji in one piece. */
export const initialOf = (name: string) => [...name][0]?.toUpperCase() ?? '';
