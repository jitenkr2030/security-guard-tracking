import type {
  Checkpoint,
  CheckpointVerification,
  VerificationMethod,
} from "@shared/types/checkpoint";

export type { Checkpoint, CheckpointVerification, VerificationMethod };

/**
 * Checkpoint with its verification status for a specific shift.
 * Used on the shift detail page patrol progress view.
 */
export interface CheckpointWithStatus extends Checkpoint {
  verified: boolean;
  verifiedAt?: number;
  verificationMethod?: VerificationMethod;
  missed: boolean;
}

/**
 * Checkpoint summary for the settings page.
 */
export interface CheckpointSummary extends Checkpoint {
  totalVerifications: number;
  lastVerifiedAt?: number;
}
