// Carries a file dropped on the home page over to the tool the visitor picks.
let pending: File | null = null;
export const holdFile = (f: File | null) => { pending = f; };
export const takeFile = () => { const f = pending; pending = null; return f; };
