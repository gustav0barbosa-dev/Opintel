import {
  cloneElement,
  isValidElement,
  useId,
  type ReactElement,
  type ReactNode,
} from 'react';
import { classNames } from '@/shared/utils/classNames';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

type ControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  required?: boolean;
};

/**
 * Agrupa rótulo, controle, dica e mensagem de erro com acessibilidade.
 *
 * <p>O controle filho recebe automaticamente {@code id}, {@code aria-invalid}
 * e {@code aria-describedby}, de modo que leitores de tela anunciem a dica e o
 * erro junto ao campo. A validação de negócio continua no backend.</p>
 */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  children,
  className,
}: FormFieldProps) {
  const generatedId = useId();
  const baseId = htmlFor ?? `field-${generatedId}`;
  const hintId = hint ? `${baseId}-hint` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const describedByIds = [hintId, errorId].filter(Boolean).join(' ');

  let control = children;
  let controlId = baseId;

  if (isValidElement(children)) {
    const element = children as ReactElement<ControlProps>;
    controlId = element.props.id ?? baseId;
    control = cloneElement(element, {
      id: controlId,
      'aria-describedby': describedByIds || element.props['aria-describedby'],
      'aria-invalid': error ? true : element.props['aria-invalid'],
      required: required || element.props.required,
    });
  }

  return (
    <div className={classNames('form-field', error && 'form-field--invalid', className)}>
      <label className="form-field__label" htmlFor={controlId}>
        {label}
        {required ? (
          <span className="form-field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {control}
      {hint ? (
        <p className="form-field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="form-field__error" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
