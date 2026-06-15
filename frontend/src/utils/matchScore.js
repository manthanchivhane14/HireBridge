/**
 * matchScore.js
 * Pure, dependency-free match score calculator.
 * No API calls, no React — safe to import anywhere.
 *
 * Scoring weights
 *   Skills match   → up to 70 pts  (proportional to % of job skills matched)
 *   Experience      → up to 20 pts  (meets minimum → full 20; partial credit below)
 *   Education       → up to 10 pts  (has any education info → 10)
 *
 * Max total = 100
 */

/**
 * Normalise a comma-separated skills string into a lowercase Set.
 * Handles null / undefined / empty gracefully.
 *
 * @param {string|null|undefined} raw
 * @returns {Set<string>}
 */
function toSkillSet(raw) {
  if (!raw || typeof raw !== 'string') return new Set();
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Calculate the match score between a user profile and a job.
 *
 * @param {Object} profile  - user profile from GET /api/profile
 * @param {Object} job      - job object from GET /api/jobs/{id}
 * @returns {{
 *   score: number,          // 0–100
 *   skillScore: number,     // 0–70
 *   expScore: number,       // 0–20
 *   eduScore: number,       // 0–10
 *   matchedSkills: string[],
 *   missingSkills: string[],
 *   totalJobSkills: number,
 * }}
 */
export function calculateMatchScore(profile, job) {
  const empty = {
    score: 0, skillScore: 0, expScore: 0, eduScore: 0,
    matchedSkills: [], missingSkills: [], totalJobSkills: 0,
  };

  if (!profile || !job) return empty;

  /* ── 1. Skills (70 pts) ─────────────────────────────────────────────────── */
  const userSkills = toSkillSet(profile.skills);
  const jobSkills  = toSkillSet(job.skills);

  const totalJobSkills = jobSkills.size;
  const matchedSkills  = [...jobSkills].filter((s) => userSkills.has(s));
  const missingSkills  = [...jobSkills].filter((s) => !userSkills.has(s));

  const skillScore = totalJobSkills > 0
    ? Math.round((matchedSkills.length / totalJobSkills) * 70)
    : 0;

  /* ── 2. Experience (20 pts) ─────────────────────────────────────────────── */
  const userExp   = Number(profile.experienceYears) || 0;
  const jobExpMin = Number(job.experienceMin)        || 0;

  let expScore = 0;
  if (jobExpMin === 0) {
    // No experience required → full bonus
    expScore = 20;
  } else if (userExp >= jobExpMin) {
    expScore = 20;
  } else if (userExp > 0) {
    // Partial credit: proportional, capped at 15
    expScore = Math.min(15, Math.round((userExp / jobExpMin) * 20));
  }

  /* ── 3. Education (10 pts) ──────────────────────────────────────────────── */
  const hasEducation =
    !!(profile.education && profile.education.trim()) ||
    !!(profile.degreeName && profile.degreeName.trim()) ||
    !!(profile.tenthSchool && profile.tenthSchool.trim());

  const eduScore = hasEducation ? 10 : 0;

  /* ── Final ──────────────────────────────────────────────────────────────── */
  const score = Math.min(100, skillScore + expScore + eduScore);

  return {
    score,
    skillScore,
    expScore,
    eduScore,
    matchedSkills: matchedSkills.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
    missingSkills: missingSkills.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
    totalJobSkills,
  };
}

/**
 * Returns a colour token based on score value.
 * 0–39  → 'low'   (red)
 * 40–69 → 'mid'   (orange)
 * 70+   → 'high'  (green)
 *
 * @param {number} score
 * @returns {'low'|'mid'|'high'}
 */
export function scoreLevel(score) {
  if (score >= 70) return 'high';
  if (score >= 40) return 'mid';
  return 'low';
}
