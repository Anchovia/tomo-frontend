import { useRef } from 'react';

// macOS Safari는 버튼을 클릭해도 포커스를 주지 않는다. 대화상자가 열린 뒤에는 무엇을 눌렀는지
// 알 수 없으므로 마지막으로 누른 요소를 미리 기억해 둔다. 키보드로 눌러도 click이 발생한다.
let lastClicked: Element | null = null;
document.addEventListener(
  'click',
  (event) => {
    lastClicked =
      event.target instanceof Element ? event.target.closest('button, a, [tabindex]') : null;
  },
  { capture: true },
);

// Radix는 닫을 때 Trigger로만 포커스를 돌려준다. Trigger 없이 open으로 여는 대화상자는
// 돌아갈 곳이 없어 포커스가 body로 빠지므로, 열기 직전에 포커스가 있던 요소를 기억해 둔다.
// 메뉴 항목에서 열었으면 항목은 곧 사라지므로 메뉴를 연 버튼을 기억한다.
// 누른 버튼이 포커스를 못 받으면 포커스는 그 버튼을 감싼 요소(없으면 body)에 있다.
function findOpener() {
  const focused = document.activeElement;
  const active = lastClicked && focused?.contains(lastClicked) ? lastClicked : focused;
  const menuTriggerId = active?.closest('[role="menu"]')?.getAttribute('aria-labelledby');
  const opener = menuTriggerId ? document.getElementById(menuTriggerId) : active;
  return opener instanceof HTMLElement && opener !== document.body ? opener : null;
}

export function useReturnFocus() {
  const openerRef = useRef<HTMLElement | null>(null);

  const rememberOpener = () => {
    openerRef.current = findOpener();
  };

  const returnFocus = (event: Event) => {
    const opener = openerRef.current;
    if (event.defaultPrevented || !opener?.isConnected) return;
    event.preventDefault();
    opener.focus();
  };

  return { rememberOpener, returnFocus };
}
