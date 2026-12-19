import { cn } from '@/shared/lib';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Icon,
  MenuItem,
} from '@/shared/ui';

import { TODO_SORT_LABEL, type TodoSort } from '../model/todo-view';

const SORTS = Object.keys(TODO_SORT_LABEL) as TodoSort[];

type TodoSortMenuProps = {
  value: TodoSort;
  onChange: (sort: TodoSort) => void;
};

export function TodoSortMenu({ value, onChange }: TodoSortMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" aria-label={`정렬: ${TODO_SORT_LABEL[value]}`}>
          {TODO_SORT_LABEL[value]}
          <Icon name="chevron-down" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SORTS.map((sort) => (
          <MenuItem
            key={sort}
            onSelect={() => onChange(sort)}
            className={cn(sort === value && 'bg-accent-tomato-soft text-accent-tomato')}
          >
            {TODO_SORT_LABEL[sort]}
          </MenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
