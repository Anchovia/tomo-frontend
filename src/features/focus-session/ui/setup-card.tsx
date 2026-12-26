import { useState } from 'react';

import type { Todo } from '@/entities/todo';
import { Button } from '@/shared/ui';

import { DEFAULT_FOCUS_SETTING } from '../model/focus-session';
import { Dial } from './dial';
import { PresetChip } from './preset-chip';
import { Stepper } from './stepper';
import { TodoPicker } from './todo-picker';

const PRESETS = [15, 25, 50];

export type FocusSetting = {
  focusMinutes: number;
  breakMinutes: number;
  cycles: number;
  todoId: number | null;
};

export type SetupCardProps = {
  today: Todo[];
  upcoming: Todo[];
  onAddTodo: () => void;
  // 랜딩의 로그인 이동, 이미 진행 중인 세션(409) 안내는 호출부에서 처리한다.
  onStart: (setting: FocusSetting) => void;
  pending?: boolean;
  todosLoading?: boolean;
  initialTodoId?: number | null;
  linkedTodo?: Todo | null;
};

export function SetupCard({
  today,
  upcoming,
  onAddTodo,
  onStart,
  pending,
  todosLoading,
  initialTodoId = null,
  linkedTodo = null,
}: SetupCardProps) {
  const [todoId, setTodoId] = useState<number | null>(initialTodoId);
  // 목록에서 사라진 To-do는 선택에서도 빠지도록 id로 찾는다.
  // 집중 버튼으로 선택된 To-do는 드롭다운에 표시하지 않는다.
  const todo =
    [...today, ...upcoming, ...(linkedTodo ? [linkedTodo] : [])].find(
      (item) => item.todoId === todoId,
    ) ?? null;
  const [focusMinutes, setFocusMinutes] = useState<number>(DEFAULT_FOCUS_SETTING.focusMinutes);
  const [breakMinutes, setBreakMinutes] = useState<number>(DEFAULT_FOCUS_SETTING.breakMinutes);
  const [cycles, setCycles] = useState<number>(DEFAULT_FOCUS_SETTING.repeatCount);

  return (
    <div className="flex items-center gap-32 rounded-3xl bg-bg-soft p-48 min-[1152px]:gap-64">
      <Dial state="setting" minutes={focusMinutes} onMinutesChange={setFocusMinutes} />
      <div className="flex min-w-0 flex-1 flex-col gap-24">
        <TodoPicker
          selected={todo}
          today={today}
          upcoming={upcoming}
          onSelect={(next) => setTodoId(next?.todoId ?? null)}
          onAddTodo={onAddTodo}
          loading={todosLoading}
        />
        <div className="flex items-center gap-16">
          <p className="flex-1 text-display text-text-primary">{focusMinutes}분</p>
          {PRESETS.map((preset) => (
            <PresetChip
              key={preset}
              selected={focusMinutes === preset}
              onClick={() => setFocusMinutes(preset)}
            >
              {preset}분
            </PresetChip>
          ))}
        </div>
        <div className="flex items-center gap-16">
          <Stepper
            label="휴식"
            unit="분"
            value={breakMinutes}
            min={1}
            max={30}
            onValueChange={setBreakMinutes}
          />
          <Stepper
            label="반복"
            unit="회"
            value={cycles}
            min={1}
            max={8}
            onValueChange={setCycles}
          />
          <Button
            variant="primary"
            size="lg"
            icon="play"
            className="flex-1"
            disabled={pending}
            onClick={() =>
              onStart({ focusMinutes, breakMinutes, cycles, todoId: todo?.todoId ?? null })
            }
          >
            집중 시작
          </Button>
        </div>
      </div>
    </div>
  );
}
