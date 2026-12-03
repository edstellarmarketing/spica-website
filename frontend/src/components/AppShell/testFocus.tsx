import { createContext, useContext, useEffect, useState, type RefObject } from "react";
import { Flag, GraduationCap, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/Button";
import { ConfirmActionModal } from "@/components/ConfirmActionModal";
import type { DeliveryMode } from "@/api/proctoring";
import { tr } from "@/i18n/tr";

// A test in progress (practice, mock, real test, free sample, level test)
// takes over the page: no menu or header to wander off through, only a slim
// bar with Finish test (timed tests) or Save and exit (practice) in the corner.
export interface TestFocus {
  mode: DeliveryMode;
  // The test being taken, e.g. "English 4 Skills Essentials" (null if unknown).
  testName: string | null;
  // A level test (certified mode, but not the final assessment).
  levelTest: boolean;
  // false while the test can't be ended from the bar (proctoring steps, scoring).
  canFinish: boolean;
  // Hands in the answer on screen and finishes the test.
  finish: RefObject<() => Promise<void>>;
  // A job candidate's assessment (the bar says so instead of "Mock test").
  candidate?: boolean;
}

const SetFocus = createContext<(f: TestFocus | null) => void>(() => {});
export const TestFocusProvider = SetFocus.Provider;

// The test page calls this on every render; on is false outside a timed test.
export function useTestFocus(
  on: boolean,
  mode: DeliveryMode,
  testName: string | null,
  levelTest: boolean,
  canFinish: boolean,
  finish: RefObject<() => Promise<void>>,
  candidate = false,
) {
  const set = useContext(SetFocus);
  useEffect(() => {
    set(on ? { mode, testName, levelTest, canFinish, finish, candidate } : null);
  }, [set, on, mode, testName, levelTest, canFinish, finish, candidate]);
  useEffect(() => () => set(null), [set]);
}

export function TestFocusBar({ focus }: { focus: TestFocus }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [ending, setEnding] = useState(false);
  const end = async () => {
    setEnding(true);
    try {
      await focus.finish.current?.();
    } finally {
      setEnding(false);
      setConfirming(false);
    }
  };
  return (
    <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-surface border-b border-rule print:hidden">
      <span className="flex items-center gap-2 min-w-0">
        <span className="h-8 w-8 rounded-input bg-navy text-lime flex items-center justify-center shrink-0">
          <GraduationCap size={20} strokeWidth={1.8} />
        </span>
        <span className="font-logo font-bold text-ink hidden sm:inline">{tr("Spica")}</span>
        {/* Which test this is: its name and whether it's the real test, the sample or a mock. */}
        <span className="flex items-center gap-2 min-w-0 sm:border-s sm:border-rule sm:ps-3 sm:ms-1">
          {focus.testName && <span className="font-display font-bold text-ink truncate">{focus.testName}</span>}
          <span className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-pill bg-navy text-white shrink-0">
            {focus.candidate
              ? tr("Assessment")
              : focus.levelTest
                ? tr("Level test")
                : focus.mode === "certified"
                  ? tr("Real test")
                  : focus.mode === "sample"
                    ? tr("Sample test")
                    : focus.mode === "practice"
                      ? tr("Practice test")
                      : tr("Mock test")}
          </span>
        </span>
      </span>
      {/* Practice: every handed-in answer is saved, so leaving keeps the place. */}
      {focus.mode === "practice" && !focus.candidate && (
        <Button variant="secondary" onClick={() => navigate(ROUTES.PRACTICE_TESTS)} className="flex items-center gap-2 !py-2">
          <LogOut size={16} /> {tr("Save and exit")}
        </Button>
      )}
      {focus.canFinish && (
        <Button variant="secondary" onClick={() => setConfirming(true)} className="flex items-center gap-2 !py-2">
          <Flag size={16} /> {tr("Finish test")}
        </Button>
      )}
      {confirming && (
        <ConfirmActionModal
          title={tr("Finish the test now?")}
          message={
            focus.mode === "certified"
              ? tr("Your answer on screen is handed in, and questions you haven't answered count as wrong. You can't come back to this test, and it uses your attempt.")
              : tr("Your answer on screen is handed in, and questions you haven't answered count as wrong. You can't come back to this test.")
          }
          confirmLabel={tr("Finish test")}
          destructive
          submitting={ending}
          onClose={() => !ending && setConfirming(false)}
          onConfirm={() => void end()}
        />
      )}
    </div>
  );
}
