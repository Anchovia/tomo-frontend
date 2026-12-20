import { DISTRACTION_LABEL, type FocusReflection, useFocusReflection } from '@/features/reflection';
import { cn } from '@/shared/lib';
import { Badge, Button, Card, CardAction, CardHeader } from '@/shared/ui';

import { RecordInfoRow } from './record-info-row';

const SCORES = [1, 2, 3, 4, 5];

type RecordReflectionCardProps = {
  recordId: number | null;
  focusEdit: boolean;
  onWrite: () => void;
  onEdit: (reflection: FocusReflection) => void;
};

export function RecordReflectionCard({
  recordId,
  focusEdit,
  onWrite,
  onEdit,
}: RecordReflectionCardProps) {
  const reflectionQuery = useFocusReflection(recordId);
  const reflection = reflectionQuery.data;

  const renderBody = () => {
    if (recordId === null) {
      return (
        <div className="flex flex-col items-start gap-12 pt-16">
          <p className="text-body text-text-secondary">아직 회고를 작성하지 않았어요.</p>
          <Button icon="edit" onClick={onWrite}>
            회고 작성
          </Button>
        </div>
      );
    }
    if (reflectionQuery.isError && !reflection) {
      return (
        <div className="flex flex-col items-start gap-12 pt-16">
          <p className="text-body text-text-secondary">회고를 불러오지 못했어요.</p>
          <Button onClick={() => void reflectionQuery.refetch()}>다시 시도</Button>
        </div>
      );
    }
    if (!reflection) {
      return <p className="pt-16 text-body text-text-secondary">불러오는 중…</p>;
    }
    return (
      <dl className="flex flex-col gap-8">
        <RecordInfoRow label="집중도" className="flex items-center gap-8">
          <span aria-hidden className="flex gap-4">
            {SCORES.map((score) => (
              <span
                key={score}
                className={cn(
                  'size-[10px] rounded-full',
                  score <= reflection.focusScore ? 'bg-accent-tomato' : 'bg-bg-well',
                )}
              />
            ))}
          </span>
          <span className="text-label-bold">{reflection.focusScore} / 5</span>
        </RecordInfoRow>
        <RecordInfoRow label="방해요소" className="flex flex-wrap gap-8">
          {reflection.distractions.length === 0
            ? '없음'
            : reflection.distractions.map((code) => (
                <Badge key={code} wrap>
                  {code === 'OTHER' && reflection.otherDistraction
                    ? `${DISTRACTION_LABEL.OTHER} · ${reflection.otherDistraction}`
                    : DISTRACTION_LABEL[code]}
                </Badge>
              ))}
        </RecordInfoRow>
        <RecordInfoRow label="한 줄 회고">{reflection.note ?? '없음'}</RecordInfoRow>
      </dl>
    );
  };

  return (
    <Card className="min-w-0 flex-1 gap-8 px-32 py-24">
      <CardHeader
        title="집중 회고"
        action={
          reflection && (
            <CardAction asChild>
              <button
                type="button"
                className="cursor-pointer"
                autoFocus={focusEdit}
                onClick={() => onEdit(reflection)}
              >
                수정
              </button>
            </CardAction>
          )
        }
      />
      {renderBody()}
    </Card>
  );
}
