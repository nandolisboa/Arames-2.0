import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductionForm } from '../ProductionForm';

describe('ProductionForm', () => {
  const baseProps = {
    profile: { display_name: 'Fernando', role: 'master' },
    isAdmin: true,
    todayStr: '2026-11-15',
    currentMonth: '2026-11',
    mobileHidden: false,
    editRequest: null,
    onCancelEdit: vi.fn(),
    onSaveProduction: vi.fn(async () => ({ ok: true })),
    onSavedSuccess: vi.fn(),
    onNotify: vi.fn(),
  };

  it('computes total pieces dynamically and applies M.LIVRE / CAIXA presets', () => {
    render(<ProductionForm {...baseProps} />);

    const kindBtn = screen.getByRole('button', { name: /Pacote selecionado/i });
    const gaugeBtn = screen.getByRole('button', { name: /Bitola:/i });
    const piecesInput = screen.getByLabelText(
      'QUANTIDADE DE ESTRIBOS'
    ) as HTMLInputElement;
    const unitsInput = screen.getByLabelText(
      'QUANTIDADE DE PACOTES'
    ) as HTMLInputElement;

    // Initial state: PACOTE / 3,8
    expect(kindBtn.textContent).toBe('PACOTE');
    expect(gaugeBtn.textContent).toBe('3,8');

    fireEvent.change(piecesInput, { target: { value: '50' } });
    fireEvent.change(unitsInput, { target: { value: '4' } });
    expect(screen.getByLabelText('TOTAL').textContent).toContain('200');

    // Cycle PACOTE -> AMARRADO -> M.LIVRE (sets gauge 4,2 and clears pieces)
    fireEvent.click(kindBtn);
    expect(kindBtn.textContent).toBe('AMARRADO');
    fireEvent.click(kindBtn);
    expect(kindBtn.textContent).toBe('M.LIVRE');
    expect(gaugeBtn.textContent).toBe('4,2');
    expect(piecesInput.value).toBe('');

    // Cycle M.LIVRE -> CAIXA (sets gauge 4,2 and pieces 250)
    fireEvent.click(kindBtn);
    expect(kindBtn.textContent).toBe('CAIXA');
    expect(gaugeBtn.textContent).toBe('4,2');
    expect(piecesInput.value).toBe('250');

    // Cycle CAIXA -> PACOTE (restores prior gauge 3,8 and pieces 50)
    fireEvent.click(kindBtn);
    expect(kindBtn.textContent).toBe('PACOTE');
    expect(gaugeBtn.textContent).toBe('3,8');
    expect(piecesInput.value).toBe('50');
  });

  it('highlights missing required fields instead of opening confirm modal', () => {
    const onNotify = vi.fn();
    render(<ProductionForm {...baseProps} onNotify={onNotify} />);

    fireEvent.click(screen.getByRole('button', { name: 'Salvar produção' }));

    expect(onNotify).toHaveBeenCalledTimes(1);
    const measureInput = screen.getByLabelText('ESTRIBO');
    expect(measureInput.getAttribute('aria-invalid')).toBe('true');
  });
});
