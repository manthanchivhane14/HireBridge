import React, { memo } from 'react';
import { FaCheck, FaTimes, FaCircle } from 'react-icons/fa';
import './ApplicationTimeline.css';

/**
 * The ordered steps shown on the timeline.
 * REVIEWED is a real backend status that sits between APPLIED and SHORTLISTED.
 * INTERVIEW_SCHEDULED maps to the "Interview" label.
 * HIRED maps to "Selected".
 */
const STEPS = [
  { key: 'APPLIED',              label: 'Applied',     icon: '📝' },
  { key: 'REVIEWED',             label: 'Reviewed',    icon: '👀' },
  { key: 'SHORTLISTED',          label: 'Shortlisted', icon: '⭐' },
  { key: 'INTERVIEW_SCHEDULED',  label: 'Interview',   icon: '🗓️' },
  { key: 'HIRED',                label: 'Selected',    icon: '🎉' },
];

/**
 * Returns the index of the current status in STEPS.
 * Returns -1 if the status is not in STEPS (e.g. REJECTED or unknown).
 */
function currentStepIndex(status) {
  return STEPS.findIndex((s) => s.key === status);
}

/**
 * ApplicationTimeline
 *
 * Props:
 *   status  {string}  — one of the backend status values
 */
const ApplicationTimeline = memo(({ status }) => {
  const isRejected = status === 'REJECTED';
  const activeIdx  = currentStepIndex(status);

  // For REJECTED we freeze the bar at the last known good step.
  // If we have no prior step info we show it at step 0 (Applied).
  // In practice the backend always sets APPLIED first, so activeIdx
  // will be -1 only for REJECTED — we treat that as "stopped at 0".
  const frozenIdx = isRejected ? 0 : activeIdx;

  return (
    <div className="atl" aria-label="Application status timeline">

      {/* ── Rejected banner ── */}
      {isRejected && (
        <div className="atl__rejected-banner" role="alert">
          <FaTimes className="atl__rejected-icon" />
          <span>Application Rejected</span>
        </div>
      )}

      {/* ── Track ── */}
      <div className="atl__track">

        {STEPS.map((step, idx) => {
          const isCompleted = !isRejected && idx < activeIdx;
          const isCurrent   = !isRejected && idx === activeIdx;
          const isFrozen    = isRejected  && idx <= frozenIdx;
          const isPending   = !isCompleted && !isCurrent && !isFrozen;

          let nodeState;
          if (isRejected && idx <= frozenIdx) nodeState = 'frozen';
          else if (isCompleted)               nodeState = 'completed';
          else if (isCurrent)                 nodeState = 'current';
          else                                nodeState = 'pending';

          return (
            <React.Fragment key={step.key}>
              {/* ── Step node ── */}
              <div className={`atl__step atl__step--${nodeState}`}>
                <div
                  className={`atl__circle atl__circle--${nodeState}`}
                  aria-label={`${step.label}: ${nodeState}`}
                >
                  {isCompleted ? (
                    <FaCheck className="atl__circle-icon" />
                  ) : isCurrent ? (
                    <FaCircle className="atl__circle-icon atl__circle-icon--pulse" />
                  ) : isRejected && idx <= frozenIdx ? (
                    <FaTimes className="atl__circle-icon" />
                  ) : (
                    <span className="atl__circle-num">{idx + 1}</span>
                  )}
                </div>

                <span className="atl__label">{step.label}</span>

                {isCurrent && (
                  <span className="atl__current-tag">Now</span>
                )}
              </div>

              {/* ── Connector line (not after last step) ── */}
              {idx < STEPS.length - 1 && (
                <div
                  className={`atl__connector ${
                    isRejected && idx < frozenIdx
                      ? 'atl__connector--frozen'
                      : !isRejected && idx < activeIdx
                      ? 'atl__connector--done'
                      : ''
                  }`}
                  aria-hidden="true"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
});

export default ApplicationTimeline;
