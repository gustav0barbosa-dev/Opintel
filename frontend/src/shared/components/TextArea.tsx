import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { classNames } from '@/shared/utils/classNames';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/**
 * Área de texto padrão. A validação de negócio continua no backend.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { invalid = false, className, rows = 3, ...rest },
  ref,
) {
  return (
    <textarea
      {...rest}
      ref={ref}
      rows={rows}
      className={classNames('text-area', invalid && 'text-area--invalid', className)}
      aria-invalid={invalid || undefined}
    />
  );
});
