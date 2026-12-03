import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ScanFace } from "lucide-react";
import { Button } from "@/components/Button";
import { ROUTES } from "@/constants/routes";
import { getFaceEnrollmentStatus, type FaceEnrollmentStatus } from "@/api/faceCheck";
import { formatShortDate } from "@/api/licenses";
import { tr } from "@/i18n/tr";

// Profile > Security: the face photo used to confirm it's you before tests,
// and a way to replace it (after proving it's you; 3 times in 30 days).
export function FacePhotoCard() {
  const navigate = useNavigate();
  const [s, setS] = useState<FaceEnrollmentStatus | null>(null);
  useEffect(() => {
    getFaceEnrollmentStatus()
      .then(setS)
      .catch(() => setS(null));
  }, []);
  // An organization that switched face checks off: nothing to manage here.
  if (!s || s.required === false) return null;
  const left = s.updatesLeft ?? 0;
  return (
    <div className="bg-surface border border-rule rounded-card shadow-sm p-6 flex flex-col gap-3">
      <h2 className="font-display font-bold text-lg text-ink flex items-center gap-2">
        <ScanFace size={18} className="text-navy-deep" /> {tr("Face photo")}
      </h2>
      <p className="text-sm text-muted">
        {s.hasPhoto
          ? tr("Your photo from {{date}} is used to confirm it's you before tests. If face checks keep failing, take a new one.", { date: formatShortDate(String(s.updatedAt).slice(0, 10)) })
          : tr("No face photo yet. You'll take one before your first test, or you can take it now.")}
      </p>
      {s.hasPhoto && (
        <p className="text-xs text-muted">
          {left > 0
            ? tr("You can update it {{n}} more times in the next 30 days. You confirm it's you first, with a face check or a code by email.", { n: left })
            : tr("You've updated your face photo 3 times in the last 30 days. Ask your administrator to reset it.")}
        </p>
      )}
      <Button variant="secondary" className="self-start" disabled={s.hasPhoto && left <= 0} onClick={() => navigate(ROUTES.FACE_PHOTO_UPDATE)}>
        {s.hasPhoto ? tr("Update my face photo") : tr("Take my face photo")}
      </Button>
    </div>
  );
}
