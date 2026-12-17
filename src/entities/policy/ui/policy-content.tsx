import type { PolicyBlock, PolicyDocument } from '../model/policy-document';

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  if (block.type === 'paragraph') return <p>{block.text}</p>;
  if (block.type === 'list') {
    return (
      <ul className="flex list-disc flex-col gap-4 pl-20">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  // 열이 많은 표는 좁은 화면에서 표 안에서만 가로로 넘긴다.
  return (
    <div className="overflow-x-auto rounded-md border border-border-subtle">
      <table className="w-full border-collapse text-left text-label">
        <thead className="bg-bg-soft text-text-primary">
          <tr>
            {block.head.map((cell) => (
              <th key={cell} scope="col" className="px-16 py-12 text-label-bold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.join('|')} className="border-t border-border-subtle">
              {row.map((cell, index) => (
                <td key={`${index}-${cell}`} className="px-16 py-12 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type PolicyContentProps = {
  document: PolicyDocument;
  // 페이지에서는 목차에서 이동할 수 있게 조항 제목에 id를 단다.
  anchored?: boolean;
};

/** 약관 본문. 공개 페이지와 가입 화면의 약관 보기에서 같이 쓴다. */
export function PolicyContent({ document, anchored = false }: PolicyContentProps) {
  return (
    // 조와 조 사이는 구분선과 넓은 간격으로, 조 안의 제목·본문은 좁은 간격으로 묶는다.
    <div className="flex flex-col divide-y divide-border-subtle text-body text-text-secondary">
      {document.sections.map((section) => (
        <section key={section.id} className="flex flex-col gap-12 py-32 first:pt-0 last:pb-0">
          <h2
            id={anchored ? section.id : undefined}
            className="scroll-mt-24 text-heading-3 text-text-primary"
          >
            {section.title}
          </h2>
          {section.blocks.map((block, index) => (
            <PolicyBlockView key={`${section.id}-${index}`} block={block} />
          ))}
        </section>
      ))}
    </div>
  );
}
