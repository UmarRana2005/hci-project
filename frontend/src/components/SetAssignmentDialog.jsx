import { useState } from 'react';
import { send } from '../api.js';
import { checkTotalMarks } from '../checks.js';
import { isPast } from '../dates.js';
import { useUser } from '../user.jsx';
import { Dialog } from './Dialog.jsx';
import { Field } from './Field.jsx';
import { LeaveGuard, UnsavedDialog } from './LeaveGuard.jsx';
import { ErrorMessage } from './Message.jsx';

const EMPTY = { title: '', instructions: '', dueDate: '', totalMarks: '' };

function checkForm(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Enter a title.';
  if (!form.dueDate) errors.dueDate = 'Choose a due date.';
  else if (isPast(form.dueDate)) errors.dueDate = 'This date is in the past. Choose today or a later day.';
  const marksError = checkTotalMarks(form.totalMarks);
  if (marksError) errors.totalMarks = marksError;
  return errors;
}

// The "Set an assignment" dialog on S7 (F7)
export function SetAssignmentDialog({ courseId, onSaved, onClose }) {
  const { setUser } = useUser();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sendError, setSendError] = useState(null);
  const [askingToDiscard, setAskingToDiscard] = useState(false);
  const [busy, setBusy] = useState(false);

  const unsaved = Object.values(form).some((value) => value !== '');

  // Everything that the four fields have in common.
  function fieldProps(name) {
    return {
      id: name,
      value: form[name],
      error: errors[name],
      onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    };
  }

  async function save(event) {
    event?.preventDefault();
    if (busy) return;
    const found = checkForm(form);
    setErrors(found);
    setSendError(null);
    const firstWrongField = Object.keys(found)[0];
    if (firstWrongField) {
      document.getElementById(firstWrongField).focus();
      return;
    }

    setBusy(true);
    try {
      const body = { ...form, totalMarks: Number(form.totalMarks) };
      onSaved(await send('POST', `/teaching/courses/${courseId}/assignments`, body));
    } catch (error) {
      setBusy(false);
      if (error.kind === 'signedOut') setUser(null);
      else if (error.field) setErrors({ [error.field]: error.message });
      else setSendError(error);
    }
  }

  function close() {
    if (unsaved) setAskingToDiscard(true);
    else onClose();
  }

  return (
    <Dialog title="Set an assignment" onCancel={close}>
      <form onSubmit={save} noValidate>
        <Field label="Title" autoComplete="off" {...fieldProps('title')} />
        <Field label="Instructions" long {...fieldProps('instructions')} />
        <div className="field-pair">
          <Field label="Due date" hint="Due at 11:59 pm on this day" type="date" {...fieldProps('dueDate')} />
          <Field
            label="Total marks"
            hint="A whole number, such as 20"
            inputMode="numeric"
            autoComplete="off"
            {...fieldProps('totalMarks')}
          />
        </div>
        {sendError?.kind === 'connection' && (
          <ErrorMessage tryAgain={() => save()}>
            The connection was lost, so the assignment was not set. Your text is still here.
          </ErrorMessage>
        )}
        {sendError && sendError.kind !== 'connection' && <ErrorMessage>{sendError.message}</ErrorMessage>}
        <div className="button-row">
          <button type="submit" className="button button-main">
            {busy ? 'Saving…' : 'Set assignment'}
          </button>
          <button type="button" className="button" onClick={close}>
            Cancel
          </button>
        </div>
      </form>

      {askingToDiscard && (
        <UnsavedDialog onKeep={() => setAskingToDiscard(false)} onDiscard={onClose} />
      )}
      <LeaveGuard unsaved={unsaved} />
    </Dialog>
  );
}
