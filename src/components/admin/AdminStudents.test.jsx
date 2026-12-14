import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AdminStudents from './AdminStudents';

const SAMPLE_STUDENTS = [
  { id: 1, name: 'Arjun Mehta', rollNo: '2024CSE109', branch: 'CSE', cgpa: 8.5, backlogs: 0, status: 'Verified', offers: 1 },
  { id: 4, name: 'Vikram Singh', rollNo: '2024ECE088', branch: 'ECE', cgpa: 6.8, backlogs: 1, status: 'Pending Review', offers: 0 },
];

describe('AdminStudents', () => {
  it('filters students by status tab and search query', () => {
    render(<AdminStudents students={SAMPLE_STUDENTS} onToggleVerification={vi.fn()} />);

    expect(screen.getByText('Arjun Mehta')).toBeInTheDocument();
    expect(screen.getByText('Vikram Singh')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Pending Review' }));
    expect(screen.queryByText('Arjun Mehta')).not.toBeInTheDocument();
    expect(screen.getByText('Vikram Singh')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'All' }));
    fireEvent.change(screen.getByPlaceholderText(/search student/i), { target: { value: '2024CSE109' } });
    expect(screen.getByText('Arjun Mehta')).toBeInTheDocument();
    expect(screen.queryByText('Vikram Singh')).not.toBeInTheDocument();
  });

  it('calls onToggleVerification with the student id when action button is clicked', () => {
    const onToggle = vi.fn();
    render(<AdminStudents students={SAMPLE_STUDENTS} onToggleVerification={onToggle} />);

    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));
    expect(onToggle).toHaveBeenCalledWith(4);

    fireEvent.click(screen.getByRole('button', { name: 'Revoke' }));
    expect(onToggle).toHaveBeenCalledWith(1);
  });
});
