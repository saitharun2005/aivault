// Saving from the admin panel, with a clear message for every outcome.

/** Runs a save, then refreshes the website. Returns the message to show the admin. */
export async function publishChange(write: () => Promise<unknown>, refresh: () => Promise<string>) {
  // Firestore never gives up by itself when it cannot reach the database, so stop waiting after 15s.
  const timeout = new Promise((_, reject) => setTimeout(() => reject({ code: "timeout" }), 15000));
  try {
    await Promise.race([write(), timeout]);
  } catch (error) {
    console.error(error);
    const code = (error as { code?: string }).code ?? "unknown";
    if (code === "permission-denied") return { ok: false, message: "Not saved: the database refused it. Publish the new firestore.rules in Firebase console, and sign out and in again." };
    if (code === "timeout") return { ok: false, message: "Not saved yet: the database did not answer. Check your internet, turn off ad blockers for this site, and check that Firestore is created." };
    return { ok: false, message: `Not saved (error: ${code}).` };
  }
  try {
    const warning = await refresh();
    return { ok: true, message: warning || "Saved. The website is updated." };
  } catch (error) {
    console.error(error);
    return { ok: true, message: "Saved, but the website could not refresh. It updates within a few minutes if the server key is set." };
  }
}
