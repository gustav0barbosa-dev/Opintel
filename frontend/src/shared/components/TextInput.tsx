import { forwardRef, type InputHTMLAttributes } from 'react';
import { classNames } from '@/shared/utils/classNames';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/**
 * Campo de texto padrão. O estado inválido é apenas visual; a validação de
 * negócio continua sendo responsabilidade do backend.
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { invalid = false, className, type = 'text', ...rest },
  ref,
) {
  return (
    <input
      {...rest}
      ref={ref}
      type={type}
      className={classNames('text-input', invalid && 'text-input--invalid', className)}
      aria-invalid={invalid || undefined}
    />
  );
});
