import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { classNames } from '@/shared/utils/classNames';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  description?: ReactNode;
}

/**
 * Caixa de seleção com rótulo e descrição opcional.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, className, ...rest },
  ref,
) {
  return (
    <label className={classNames('checkbox', className)}>
      <input {...rest} ref={ref} type="checkbox" />
      <span className="checkbox__copy">
        <span className="checkbox__label">{label}</span>
        {description ? <span className="checkbox__description">{description}</span> : null}
      </span>
    </label>
  );
});
