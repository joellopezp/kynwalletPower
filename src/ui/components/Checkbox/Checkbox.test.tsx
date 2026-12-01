import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectNoA11yViolations } from '@/test/a11y';
import { Checkbox } from './Checkbox';

function Controlled() {
  const [checked, setChecked] = useState(false);
  return <Checkbox label="Recordarme" checked={checked} onChange={setChecked} />;
}

describe('Checkbox', () => {
  it('US5-2: casilla con etiqueta que alterna su estado', async () => {
    render(<Controlled />);
    const checkbox = screen.getByRole('checkbox', { name: 'Recordarme' });
    expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(screen.getByText('Recordarme'));
    expect(checkbox).not.toBeChecked();
  });

  it('FR-015: no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Controlled />);
    await expectNoA11yViolations(container);
  });

  it('FR-003 (002): acepta una etiqueta con contenido enriquecido', () => {
    render(
      <Checkbox
        label={
          <>
            Acepto los <strong>términos y condiciones</strong>
          </>
        }
        checked={false}
        onChange={() => {}}
      />,
    );
    expect(
      screen.getByRole('checkbox', { name: 'Acepto los términos y condiciones' }),
    ).toBeInTheDocument();
  });

  it('US2-9 (002): el error se asocia a la casilla y se puede enfocar por ref', async () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = render(
      <Checkbox
        label="Acepto"
        checked={false}
        onChange={() => {}}
        error="Debes aceptar"
        ref={ref}
      />,
    );
    const checkbox = screen.getByRole('checkbox', { name: 'Acepto' });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription('Debes aceptar');
    ref.current?.focus();
    expect(checkbox).toHaveFocus();
    await expectNoA11yViolations(container);
  });

  it('sin error no marca la casilla como inválida', () => {
    render(<Controlled />);
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid');
  });
});
