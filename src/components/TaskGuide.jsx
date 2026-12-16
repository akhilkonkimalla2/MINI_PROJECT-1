import {
  BedDouble,
  BookOpen,
  Check,
  ClipboardCheck,
  Coffee,
  Compass,
  Landmark,
  Navigation,
  Sparkles,
  Trophy,
  Utensils,
} from 'lucide-react';
import { useState } from 'react';
import { PARENT_TASK_GUIDES, STUDENT_TASK_GUIDES } from '../data/campusData';

const TASK_ICONS = {
  'parent-admission': ClipboardCheck,
  'parent-fee': Landmark,
  'parent-hostel': BedDouble,
  'parent-lounge': Coffee,
  'student-orientation': Sparkles,
  'student-labs': BookOpen,
  'student-food': Utensils,
  'student-clubs': Trophy,
};

export default function TaskGuide({
  activeRole,
  activeStepId,
  onNavigateStep,
  locations = [],
}) {
  const [checkedSteps, setCheckedSteps] = useState({});

  if (activeRole === 'manager') return null;

  const isParent = activeRole === 'parent';
  const tasks = isParent ? PARENT_TASK_GUIDES : STUDENT_TASK_GUIDES;

  const toggleCheck = (e, stepId) => {
    e.stopPropagation();
    setCheckedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  return (
    <section aria-label="What brings you to campus today?" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-meadow-600 text-white shadow-xs">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-navy-900 sm:text-base">
              What brings you to campus today?
            </h2>
            <p className="text-[11px] font-medium text-slate-500">
              {isParent
                ? 'Step-by-step checklists · Tap any step for Main Gate directions'
                : 'Quick-action guides · Tap any step to highlight & navigate'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {tasks.map((task) => {
          const Icon = TASK_ICONS[task.id] || Compass;
          const completedCount = isParent
            ? task.steps.filter((s) => checkedSteps[s.id]).length
            : 0;

          return (
            <div
              key={task.id}
              className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs"
            >
              {/* Task Card Header */}
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-meadow-100 text-meadow-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="text-xs font-bold leading-snug text-navy-900 sm:text-sm">
                    {task.title}
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-bold text-navy-800">
                  {isParent && completedCount > 0
                    ? `${completedCount}/${task.steps.length} Done`
                    : task.badge}
                </span>
              </div>

              {/* Steps / Quick-Action Rows */}
              <div className="space-y-1.5">
                {task.steps.map((step, index) => {
                  const isChecked = !!checkedSteps[step.id];
                  const isSelected = activeStepId === step.id;
                  const targetLoc = locations.find((l) => l.id === step.locationId);
                  const liveStatus = targetLoc?.status;
                  const hasNotice =
                    Boolean(targetLoc?.tempNotice) ||
                    liveStatus === 'Crowded' ||
                    liveStatus === 'Maintenance';

                  return (
                    <div
                      key={step.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onNavigateStep(step)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onNavigateStep(step);
                        }
                      }}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2 transition cursor-pointer ${
                        isSelected
                          ? 'border-meadow-600 bg-meadow-50 ring-1 ring-meadow-500/40'
                          : 'border-slate-100 bg-slate-50/75 hover:border-meadow-400 hover:bg-meadow-50/40'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isParent ? (
                          <button
                            type="button"
                            onClick={(e) => toggleCheck(e, step.id)}
                            aria-label={`Mark "${step.label}" as ${isChecked ? 'incomplete' : 'complete'}`}
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold transition cursor-pointer ${
                              isChecked
                                ? 'border-meadow-600 bg-meadow-600 text-white'
                                : 'border-slate-300 bg-white text-navy-800 hover:border-meadow-500'
                            }`}
                          >
                            {isChecked ? <Check className="h-3 w-3" /> : index + 1}
                          </button>
                        ) : (
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[10px] font-bold text-white">
                            {index + 1}
                          </span>
                        )}
                        <div className="min-w-0">
                          <span
                            className={`block truncate text-xs font-semibold ${
                              isParent && isChecked
                                ? 'text-slate-400 line-through'
                                : 'text-navy-900'
                            }`}
                          >
                            {step.label}
                          </span>
                          {targetLoc && (
                            <span className="flex items-center gap-1.5 truncate text-[10px] text-slate-500">
                              <span>{targetLoc.timings}</span>
                              {hasNotice && (
                                <span className="rounded bg-amber-100 px-1 py-0.2 font-bold text-amber-800">
                                  {targetLoc.tempNotice || liveStatus}
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-meadow-600 px-2 py-1 text-[11px] font-bold text-white shadow-2xs transition hover:bg-meadow-700">
                        <Navigation className="h-3 w-3" />
                        <span>Navigate</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
