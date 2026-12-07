import { Link, type LinkProps } from 'react-router-dom';
import { classNames } from '@/shared/utils/classNames';
import type { ButtonVariant } from './Button';

interface LinkButtonProps extends LinkProps {
  variant?: ButtonVariant;
  size?: 'small' | 'medium';
}

/**
 * Link com aparência de botão.
 *
 * <p>Usa um único elemento interativo ({@code <a>}), evitando o padrão inválido
 * de botão dentro de link e mantendo o comportamento de navegação correto.</p>
 */
export function LinkButton({
  variant = 'primary',
  size = 'medium',
  className,
  ...rest
}: LinkButtonProps) {
  return (
    <Link
      {...rest}
      className={classNames(
        'button',
        `button--${variant}`,
        size === 'small' && 'button--small',
        className,
      )}
    />
  );
}
