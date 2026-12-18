import { useEffect } from 'react';

import { Icon } from '@/shared/ui';

import {
  formatPolicyEffectiveNotice,
  formatPolicyMeta,
  type PolicyDocument,
} from '../model/policy-document';
import { PolicyContent } from './policy-content';

export type PolicyDocumentPageProps = {
  document: PolicyDocument;
};

/** 이용약관·개인정보 처리방침의 제목·시행일·목차·본문. 화면 여백은 감싸는 쪽이 정한다. */
export function PolicyDocumentBody({ document }: PolicyDocumentPageProps) {
  const effectiveNotice = formatPolicyEffectiveNotice(document);

  // 앱 안에서 이동하면 브라우저가 이전 화면의 스크롤 위치를 그대로 둔다.
  // 약관은 처음부터 읽도록 맨 위에서 연다. 조항 주소(#)로 들어온 경우만 그 위치를 둔다.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [document]);

  return (
    <div className="flex flex-col gap-24">
      <div className="flex flex-col gap-4">
        <h1 className="text-heading-1 text-text-primary">{document.title}</h1>
        <p className="text-label text-text-secondary">{formatPolicyMeta(document)}</p>
      </div>
      <article className="flex flex-col gap-32 rounded-2xl border border-border-subtle bg-bg-card p-32 shadow-card">
        {/* 조항이 많아 목차를 기본으로 접어 두고, 필요할 때만 펼친다. */}
        <details className="group rounded-lg bg-bg-soft">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-20 py-16 text-label-bold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus [&::-webkit-details-marker]:hidden">
            목차
            <Icon
              name="chevron-down"
              className="size-20 text-text-secondary transition-transform group-open:rotate-180"
            />
          </summary>
          <nav aria-label="목차">
            <ol className="flex flex-col gap-8 px-20 pb-16 text-label text-text-secondary">
              {document.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="hover:text-text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </details>
        <PolicyContent document={document} anchored />
        {effectiveNotice && <p className="text-label text-text-muted">{effectiveNotice}</p>}
      </article>
    </div>
  );
}

/** 이용약관·개인정보 처리방침 공개 페이지의 본문 영역. */
export function PolicyDocumentPage({ document }: PolicyDocumentPageProps) {
  return (
    <div className="mx-auto w-full max-w-content pt-48 pb-[96px]">
      <PolicyDocumentBody document={document} />
    </div>
  );
}
