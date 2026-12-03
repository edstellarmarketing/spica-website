import { api } from "@/lib/api";

export type FaceCheckPurpose = "placement" | "practice" | "practice_test";

export interface FaceEnrollmentStatus {
  enrolled: boolean;
  required?: boolean;
  // Profile > Security: the photo on file, and updates left this month.
  hasPhoto?: boolean;
  updatedAt?: string | null;
  updatesLeft?: number;
  // No photo since face consent was withdrawn: a new one needs an emailed code.
  codeNeeded?: boolean;
}

export function getFaceEnrollmentStatus(): Promise<FaceEnrollmentStatus> {
  return api("/face/enrollment/status");
}

// Practice Modules: whether a face check is still needed since signing in
// (one passed check per sign-in is enough for practice sets).
export function getPracticeFaceCheck(): Promise<{ needed: boolean }> {
  return api("/face/practice-check");
}

// Up to 3 shots, averaged. Replacing a photo needs proofId (a face check or an emailed code).
export function enrollFace(imagesBase64: string[], proofId?: string): Promise<{ status: "enrolled" | "failed"; reasons?: string[] }> {
  return api("/face/enrollment", {
    method: "POST",
    body: JSON.stringify({ consentGiven: true, imagesBase64, proofId }),
  });
}

export function verifyFaceForUpdate(imageBase64: string): Promise<{ allowed: boolean; proofId?: string; reason?: string }> {
  return api("/face/enrollment/update/verify-face", { method: "POST", body: JSON.stringify({ imageBase64 }) });
}

export function requestFaceUpdateCode(): Promise<{ proofId: string }> {
  return api("/face/enrollment/update/email-code", { method: "POST" });
}

export function verifyFaceUpdateCode(proofId: string, code: string): Promise<{ verified: boolean; proofId: string }> {
  return api("/face/enrollment/update/email-code/verify", { method: "POST", body: JSON.stringify({ proofId, code }) });
}

export interface FacePhotoOf {
  hasPhoto: boolean;
  updatedAt: string | null;
  changes: { kind: "self_update" | "staff_reset" | "withdrawn"; proof: "face" | "email_code" | null; at: string; by: string | null }[];
}

// Staff and Org Admins: a person's face photo and its history, and a reset.
export function getFacePhotoOf(userId: string): Promise<FacePhotoOf> {
  return api(`/face/of/${userId}`);
}

export function resetFacePhotoOf(userId: string): Promise<{ reset: boolean }> {
  return api(`/face/of/${userId}/reset`, { method: "POST" });
}

export interface FaceVerifyResult {
  faceCheckId: string;
  allowed: boolean;
  decision: "match" | "uncertain" | "mismatch" | "no_face" | "multiple_faces" | "spoof" | "error";
  retake: boolean;
  fallbackEligible?: boolean;
  retriesRemaining?: number;
  reason?: string;
}

export function verifyFace(purpose: FaceCheckPurpose, imageBase64: string, sessionId?: string): Promise<FaceVerifyResult> {
  return api("/face/verify", {
    method: "POST",
    body: JSON.stringify({ purpose, imageBase64, sessionId }),
  });
}

export function requestFaceFallbackOtp(faceCheckId: string): Promise<{ sent: boolean }> {
  return api("/face/otp/request", { method: "POST", body: JSON.stringify({ faceCheckId }) });
}

export function verifyFaceFallbackOtp(faceCheckId: string, code: string): Promise<{ allowed: boolean; faceCheckId: string }> {
  return api("/face/otp/verify", { method: "POST", body: JSON.stringify({ faceCheckId, code }) });
}
