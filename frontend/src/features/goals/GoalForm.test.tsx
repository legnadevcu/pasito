import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../../state/useAppStore';
import { GoalForm } from './GoalForm';

function renderNewGoal() {
  return render(
    <MemoryRouter initialEntries={['/goals/new']}>
      <Routes>
        <Route path="/goals/new" element={<GoalForm />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GoalForm con plantillas', () => {
  beforeEach(() => {
    useAppStore.setState({
      goals: [],
      activities: [],
      tasks: [],
      logs: [],
      ready: true,
    });
  });

  it('rellena el formulario y muestra las actividades sugeridas al elegir una plantilla', async () => {
    const user = userEvent.setup();
    renderNewGoal();

    await user.click(screen.getByRole('button', { name: 'Aprender React' }));

    expect(screen.getByLabelText('Título')).toHaveValue('Aprender React');
    expect(screen.getByLabelText('Relevancia')).toHaveValue('alta');
    expect(screen.getByLabelText('Plazo (por ejemplo, “en 3 meses”)')).toHaveValue('en 3 meses');

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).toBeChecked();
    expect(screen.getByText('Estudiar React')).toBeInTheDocument();
    expect(screen.getByText(/45 min/)).toBeInTheDocument();

    await user.click(checkboxes[0]!);
    expect(checkboxes[0]).not.toBeChecked();
  });

  it('cambia de plantilla y reemplaza las actividades sugeridas', async () => {
    const user = userEvent.setup();
    renderNewGoal();

    await user.click(screen.getByRole('button', { name: 'Aprender React' }));
    await user.click(screen.getByRole('button', { name: 'Preparar un examen' }));

    expect(screen.getByLabelText('Título')).toHaveValue('Preparar un examen');
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    expect(screen.getByText('Simulacro de examen')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Preparar un examen' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('no muestra plantillas al editar una meta existente', () => {
    useAppStore.setState({
      goals: [
        {
          id: 'goal-1',
          title: 'Meta existente',
          relevance: 'media',
          startDate: '2026-01-01',
          deadline: '2026-02-01',
          status: 'activa',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      ready: true,
    });

    render(
      <MemoryRouter initialEntries={['/goals/goal-1/edit']}>
        <Routes>
          <Route path="/goals/:id/edit" element={<GoalForm />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.queryByText('Empezar desde una plantilla')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Título')).toHaveValue('Meta existente');
  });
});
