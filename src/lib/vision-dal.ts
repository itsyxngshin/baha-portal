import 'server-only';
import { dbQuery, sql } from '@/lib/db';

export interface VisionCameraSnapshot {
  camera_id: string;
  road_id: string;
  barangay_psgc: string | null;
  label: string;
  source_type: string;
  status: 'ok' | 'low_visibility' | 'camera_offline' | 'inference_error';
  smoothed_depth_cm: number | null;
  wetted_ratio: number | null;
  confidence: number;
  brightness_score: number | null;
  blur_score: number | null;
  human_scale: string;
  severity: string;
  snapshot_url: string | null;
  captured_at: string;
}

export async function listLatestVisionCameras(): Promise<VisionCameraSnapshot[]> {
  try {
    const { rows } = await dbQuery<VisionCameraSnapshot>(sql`
      SELECT DISTINCT ON (c.id)
        c.id AS camera_id,
        c.road_id,
        c.barangay_psgc,
        c.label,
        c.source_type,
        COALESCE(r.status, 'camera_offline') AS status,
        r.smoothed_depth_cm,
        r.wetted_ratio,
        COALESCE(r.confidence, 0) AS confidence,
        r.brightness_score,
        r.blur_score,
        COALESCE(r.human_scale, 'Unverified') AS human_scale,
        COALESCE(r.severity, 'unknown') AS severity,
        r.snapshot_url,
        COALESCE(r.captured_at, c.updated_at)::text AS captured_at
      FROM vision_cameras c
      LEFT JOIN vision_readings r ON r.camera_id = c.id
      WHERE c.is_active = TRUE
      ORDER BY c.id, r.captured_at DESC NULLS LAST
    `);
    return rows;
  } catch {
    return [];
  }
}
