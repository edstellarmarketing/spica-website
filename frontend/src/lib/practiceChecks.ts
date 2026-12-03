// Practice Modules check the device once per sign-in (owner decision 25 Nov
// 2026): what passed (internet, speakers, microphone) is remembered in this
// tab until the learner signs out, so the next set starts without the same
// checks again. Tests always run their own checks.
const KEY = "spica.practiceDeviceChecks";

type Passed = { userId: string; internet?: boolean; speaker?: boolean; mic?: boolean };

function read(): Passed | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Passed) : null;
  } catch {
    return null;
  }
}

export function devicesAlreadyChecked(userId: string | undefined, needs: { mic: boolean; speaker: boolean }): boolean {
  const p = read();
  if (!userId || !p || p.userId !== userId || !p.internet) return false;
  return (!needs.speaker || !!p.speaker) && (!needs.mic || !!p.mic);
}

export function rememberDevicesChecked(userId: string | undefined, needs: { mic: boolean; speaker: boolean }) {
  if (!userId) return;
  const p = read();
  const base: Passed = p && p.userId === userId ? p : { userId };
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...base, internet: true, speaker: base.speaker || needs.speaker, mic: base.mic || needs.mic }));
  } catch {
    // Storage blocked: the check simply runs again next time.
  }
}

export function forgetPracticeChecks() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // nothing to forget
  }
}
