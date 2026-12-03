import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getOnboardingProfile, type OnboardingProfile } from "@/api/onboarding";
import { getFaceEnrollmentStatus, type FaceEnrollmentStatus } from "@/api/faceCheck";
import { tr } from "@/i18n/tr";

// How complete a learner's profile is (owner, 30 Nov 2026): name, country,
// city, job role, goal level, daily practice time, exam date and face photo
// (when their account uses face checks). Gender and age are optional and
// sensitive, so they never count.
type Field = { label: string; done: boolean; tab: string };

export function ProfileCompletion({ onOpen, refreshKey }: { onOpen: (tab: string) => void; refreshKey?: string }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<OnboardingProfile | null | undefined>(undefined);
  const [face, setFace] = useState<FaceEnrollmentStatus | null>(null);
  useEffect(() => {
    getOnboardingProfile()
      .then((p) => setProfile(p))
      .catch(() => setProfile(null));
    getFaceEnrollmentStatus()
      .then(setFace)
      .catch(() => setFace(null));
  }, [refreshKey]);
  if (user?.role !== "learner" || profile === undefined) return null;

  const p = profile ?? ({} as Partial<OnboardingProfile>);
  const fields: Field[] = [
    { label: tr("Name"), done: !!(user?.firstName && user?.lastName), tab: "account" },
    { label: tr("Country"), done: !!p.country, tab: "account" },
    { label: tr("City"), done: !!p.city, tab: "account" },
    { label: tr("Job role"), done: !!p.job_role, tab: "account" },
    { label: tr("Goal level"), done: !!p.goal_level && p.goal_level !== "unsure", tab: "learning" },
    { label: tr("Daily practice time"), done: !!p.daily_minutes_preference, tab: "learning" },
    { label: tr("Exam date"), done: !!p.exam_date, tab: "learning" },
  ];
  if (face && face.required !== false) fields.push({ label: tr("Face photo"), done: !!(face.enrolled || face.hasPhoto), tab: "security" });
  const done = fields.filter((f) => f.done).length;
  const percent = Math.round((done / fields.length) * 100);
  const missing = fields.filter((f) => !f.done);

  return (
    <div className="mt-3 max-w-md">
      <div className="flex items-center justify-between text-xs text-white/90 mb-1">
        <span className="font-semibold">{tr("Profile {{percent}}% complete", { percent })}</span>
        <span>
          {done}/{fields.length}
        </span>
      </div>
      <div className="h-2 rounded-pill bg-white/20 overflow-hidden" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-pill bg-white" style={{ width: `${percent}%` }} />
      </div>
      {missing.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mt-2 text-xs text-white/85">
          <span>{tr("Add:")}</span>
          {missing.map((f) => (
            <button key={f.label} onClick={() => onOpen(f.tab)} className="px-2 py-0.5 rounded-pill border border-white/40 hover:bg-white/15 cursor-pointer">
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
