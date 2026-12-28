import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Plus } from 'lucide-react';
import { Task } from '../../types';
import { EditorialCategoryBadge } from '../EditorialCategoryBadge';
import { useSecurityCamouflage } from '../../context/SecurityCamouflageContext';

interface MobileTasksTabProps {
  isAdminFieldView: boolean;
  canManageTasks: boolean;
  tasks: Task[];
  myTasks: Task[];
  onToggleTask: (taskId: string) => Promise<void>;
  onOpenNewTaskModal?: () => void;
}

export function MobileTasksTab({
  isAdminFieldView,
  canManageTasks,
  tasks,
  myTasks,
  onToggleTask,
  onOpenNewTaskModal,
}: MobileTasksTabProps) {
  const { mask } = useSecurityCamouflage();
  const [taskFilterScope, setTaskFilterScope] = useState<'all' | 'pending' | 'mine'>('all');

  const displayedTasks = useMemo(() => {
    if (!isAdminFieldView) return myTasks;
    if (taskFilterScope === 'pending') {
      return tasks.filter((t) => t && t.status !== '완료');
    }
    if (taskFilterScope === 'mine') {
      return myTasks;
    }
    return tasks;
  }, [isAdminFieldView, tasks, myTasks, taskFilterScope]);

  const scopeSource = isAdminFieldView ? tasks : myTasks;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2.5 border-b border-line">
        <div>
          <h2 className="text-[18px] font-extrabold text-ink">
            {isAdminFieldView ? '프로젝트 전체 과제' : '준비 과제 & 물품'}
          </h2>
          <span className="text-[13.5px] font-bold text-ink-secondary font-mono tabular-nums">
            완료 {scopeSource.filter((t) => t.status === '완료').length} / {scopeSource.length}건
          </span>
        </div>

        {/* Add Task Icon-Only Button per RULE[AGENTS_md] (44x44px) */}
        {canManageTasks && onOpenNewTaskModal && (
          <button
            type="button"
            onClick={onOpenNewTaskModal}
            className="w-11 h-11 rounded-xl bg-accent hover:bg-accent-hover border border-accent text-accent-ink dark:border-line-strong flex items-center justify-center transition cursor-pointer shadow-xs dark:shadow-none"
            title="새 과제 또는 물품 등록"
            aria-label="새 과제 또는 물품 등록"
          >
            <Plus className="w-5 h-5 stroke-[2.25]" />
          </button>
        )}
      </div>

      {isAdminFieldView && (
        <div className="flex items-center gap-1.5">
          {[
            { id: 'all' as const, label: `전체 (${tasks.length})` },
            {
              id: 'pending' as const,
              label: `미완료 (${tasks.filter((t) => t.status !== '완료').length})`,
            },
            { id: 'mine' as const, label: `내 담당 (${myTasks.length})` },
          ].map((flt) => (
            <button
              key={flt.id}
              type="button"
              onClick={() => setTaskFilterScope(flt.id)}
              className={`px-3 py-1.5 rounded-lg border text-[12.5px] font-bold transition cursor-pointer ${
                taskFilterScope === flt.id
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'bg-surface text-ink-secondary border-line-strong hover:text-ink'
              }`}
            >
              {flt.label}
            </button>
          ))}
        </div>
      )}

      {/* Tasks List */}
      <div className="space-y-3">
        {displayedTasks.length === 0 ? (
          <div className="py-12 text-center rounded-xl bg-surface border border-line text-ink-muted dark:text-ink-secondary text-[15px] font-medium p-4 shadow-xs dark:shadow-none">
            등록된 과제나 물품이 없습니다.
          </div>
        ) : (
          displayedTasks.map((task) => {
            const isDone = task.status === '완료';

            return (
              <div
                key={task.id}
                className={`p-4 min-h-[60px] rounded-xl border transition flex items-start gap-3 shadow-xs dark:shadow-none ${
                  isDone
                    ? 'bg-elevated border-line dark:bg-sub dark:border-line-strong opacity-80'
                    : 'bg-surface border-line dark:border-line-strong'
                }`}
              >
                {/* Icon-Only Toggle Button (44x44px hitbox) */}
                <button
                  type="button"
                  disabled={!canManageTasks}
                  onClick={() => canManageTasks && onToggleTask(task.id)}
                  className="w-11 h-11 rounded-xl bg-elevated hover:bg-surface-hover-strong border border-line-strong text-ink-secondary dark:text-ink flex items-center justify-center shrink-0 cursor-pointer transition disabled:opacity-45 disabled:cursor-not-allowed"
                  title={
                    !canManageTasks
                      ? '과제 완료 처리는 팀 리더만 가능합니다'
                      : isDone
                      ? '완료 취소'
                      : '과제 완료 처리'
                  }
                  aria-label={
                    !canManageTasks
                      ? '과제 완료 처리는 팀 리더만 가능합니다'
                      : isDone
                      ? '완료 취소'
                      : '과제 완료 처리'
                  }
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-status-emerald" />
                  ) : (
                    <Circle className="w-5 h-5 text-ink-muted hover:text-accent dark:text-ink-secondary dark:hover:text-accent" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-2">
                    <EditorialCategoryBadge category={task.category} className="mt-0.5 shrink-0" />
                    <p
                      className={`text-[15px] font-bold leading-relaxed break-words ${
                        isDone ? 'line-through text-ink-muted dark:text-ink-secondary' : 'text-ink'
                      }`}
                    >
                      {mask(task.title)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-ink-secondary mt-2 font-medium">
                    <span>{mask(task.category)}</span>
                    {task.assignee && (
                      <>
                        <span aria-hidden="true" className="text-line-strong">|</span>
                        <span>담당: {task.assignee}</span>
                      </>
                    )}
                    {task.dueDate && (
                      <>
                        <span aria-hidden="true" className="text-line-strong">|</span>
                        <span className="font-mono tabular-nums font-bold text-highlight">마감: {task.dueDate}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
