import { render, screen } from '@testing-library/react';
import { expectNoA11yViolations } from '@/test/a11y';
import { PasswordStrength } from './PasswordStrength';

describe('PasswordStrength · FR-025 [AGREGA · CR-01]', () => {
  it('con la contraseña vacía no muestra nivel', () => {
    const { container } = render(<PasswordStrength password="" />);
    expect(container).toHaveTextContent('');
    expect(screen.queryByText(/Seguridad/)).not.toBeInTheDocument();
  });

  it.each([
    ['abc', 'Débil'],
    ['Abcdefghi1', 'Media'],
    ['Abcdefgh1#', 'Fuerte'],
  ])('US2-13: %s → "%s"', (password, label) => {
    render(<PasswordStrength password={password} />);
    expect(screen.getByText(`Seguridad de la contraseña: ${label}`)).toBeVisible();
  });

  it('se anuncia de forma educada a tecnologías de asistencia', () => {
    const { container } = render(<PasswordStrength password="abc" />);
    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull();
  });

  it('la barra es decorativa y refleja el nivel', () => {
    const { container } = render(<PasswordStrength password="Abcdefghi1" />);
    const bar = container.querySelector('[aria-hidden="true"]');
    expect(bar).toHaveAttribute('data-level', 'medium');
  });

  it('sin violaciones de accesibilidad', async () => {
    const { container } = render(<PasswordStrength password="Abcdefgh1#" />);
    await expectNoA11yViolations(container);
  });
});
