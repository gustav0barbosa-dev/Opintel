import { forwardRef, type SelectHTMLAttributes } from 'react';
import { classNames } from '@/shared/utils/classNames';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  placeholder?: string;
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { options, placeholder, invalid = false, className, ...rest },
  ref,
) {
  return (
    <select
      {...rest}
      ref={ref}
      className={classNames('select', invalid && 'select--invalid', className)}
      aria-invalid={invalid || undefined}
    >
      {placeholder ? <option value="">{placeholder}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
});
