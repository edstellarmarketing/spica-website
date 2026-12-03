-- Up Migration
-- A learner can replace their enrolled face photo (Profile > Security), after
-- proving it's them (a face check against the current photo, or an emailed
-- code); staff can reset it. Every change is kept here, for limits (3 self
-- updates in 30 days) and for reviewers next to that person's results.
-- 'withdrawn': the person withdrew face consent (photo deleted); enrolling
-- again afterwards needs an emailed code, so it can't swap the face freely.

CREATE TABLE face_enrollment_changes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    kind text NOT NULL,
    proof text,
    changed_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT face_enrollment_changes_pkey PRIMARY KEY (id),
    CONSTRAINT face_enrollment_changes_kind_check CHECK (kind IN ('self_update', 'staff_reset', 'withdrawn')),
    CONSTRAINT face_enrollment_changes_proof_check CHECK (proof IS NULL OR proof IN ('face', 'email_code')),
    CONSTRAINT face_enrollment_changes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT face_enrollment_changes_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE INDEX idx_face_enrollment_changes_user ON face_enrollment_changes USING btree (user_id, created_at);

-- A short-lived proof that lets one photo update through (15 minutes, used once).
CREATE TABLE face_update_proofs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    method text NOT NULL,
    code_hash text,
    verified_at timestamp with time zone,
    used_at timestamp with time zone,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT face_update_proofs_pkey PRIMARY KEY (id),
    CONSTRAINT face_update_proofs_method_check CHECK (method IN ('face', 'email_code')),
    CONSTRAINT face_update_proofs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_face_update_proofs_user ON face_update_proofs USING btree (user_id);

-- Down Migration
DROP TABLE face_update_proofs;
DROP TABLE face_enrollment_changes;
