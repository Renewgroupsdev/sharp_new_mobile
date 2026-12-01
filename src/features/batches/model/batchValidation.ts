import { Batch, BatchFormErrors, BatchFormValues } from './batch.types';

/**
 * Checks the Add / Edit batch form.
 * `others` = every other batch (duplicate-name check).
 * `students` = students already assigned when editing (seats can't go below it).
 */
export const validateBatchForm = (
  v: BatchFormValues,
  others: Batch[],
  students = 0,
): BatchFormErrors => {
  const e: BatchFormErrors = {};

  const name = v.name.trim();
  if (!name) {
    e.name = 'Enter the batch name.';
  } else if (others.some(b => b.name.trim().toLowerCase() === name.toLowerCase())) {
    e.name = 'A batch with this name already exists.';
  }

  if (!v.startDate) {
    e.startDate = 'Pick the start date.';
  }
  if (!v.endDate) {
    e.endDate = 'Pick the end date.';
  } else if (v.startDate && v.endDate < v.startDate) {
    e.endDate = 'End date must be on or after the start date.';
  }

  const seats = Number(v.seats);
  if (!v.seats.trim()) {
    e.seats = 'Enter the number of seats.';
  } else if (!Number.isInteger(seats) || seats < 1) {
    e.seats = 'Seats must be 1 or more.';
  } else if (seats < students) {
    e.seats = `${students} students are already assigned.`;
  }

  if (v.mentors.trim() !== '' && (!Number.isInteger(Number(v.mentors)) || Number(v.mentors) < 0)) {
    e.mentors = 'Enter 0 or more.';
  }

  return e;
};

export const hasErrors = (e: BatchFormErrors) => Object.values(e).some(Boolean);
