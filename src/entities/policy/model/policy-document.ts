export type PolicyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] };

export type PolicySection = {
  id: string;
  title: string;
  blocks: PolicyBlock[];
};

/** 약관·안내 문서. 서버에 문서를 주는 API가 없어서 노션 서비스 정책 원문을 그대로 옮겨 둔다. */
export type PolicyDocument = {
  title: string;
  version: string;
  // 시행일이 아직 정해지지 않은 문서는 비워 둔다.
  effectiveDate?: string;
  // 운영자·문의처처럼 본문 앞에 두는 문서 정보
  sections: PolicySection[];
};

function formatKoreanDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${year}년 ${month}월 ${day}일`;
}

/** "버전 1.0.0 · 시행일 2026년 12월 15일" */
export function formatPolicyMeta({ version, effectiveDate }: PolicyDocument) {
  const parts = [`버전 ${version}`];
  if (effectiveDate) parts.push(`시행일 ${formatKoreanDate(effectiveDate)}`);
  return parts.join(' · ');
}

export function formatPolicyEffectiveNotice({ effectiveDate }: PolicyDocument) {
  return effectiveDate ? `이 문서는 ${formatKoreanDate(effectiveDate)}부터 시행해요.` : null;
}
