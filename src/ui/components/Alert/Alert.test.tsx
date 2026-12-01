import { render, screen } from '@testing-library/react';
import { expectNoA11yViolations } from '@/test/a11y';
import { Alert } from './Alert';

describe('Alert', () => {
  it('FR-015: tone="error" usa role="alert"', () => {
    render(<Alert tone="error">Falló</Alert>);
    expect(screen.getByRole('alert')).toHaveTextContent('Falló');
  });

  it('FR-015: tone="info" usa role="status"', () => {
    render(<Alert tone="info">Aviso</Alert>);
    expect(screen.getByRole('status')).toHaveTextContent('Aviso');
  });

  it('FR-013 (002): tone="success" usa role="status"', () => {
    render(<Alert tone="success">Cuenta creada</Alert>);
    expect(screen.getByRole('status')).toHaveTextContent('Cuenta creada');
  });

  it('el icono es decorativo y no forma parte del texto anunciado', () => {
    const { container } = render(<Alert tone="info">Próximamente</Alert>);
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/^Próximamente$/);
  });

  it('FR-015: no tiene violaciones de accesibilidad', async () => {
    const { container } = render(<Alert tone="error">Falló</Alert>);
    await expectNoA11yViolations(container);
  });
});
