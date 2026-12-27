import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';
import type { Organization } from '../types';
import { useCT } from '../cabinetTexts';

interface Props {
  onCreated: (org: Organization) => void;
  onCancel?: () => void;
}

export function OrganizationForm({ onCreated, onCancel }: Props) {
  const T = useCT();
  const O = T.org;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contacts, setContacts] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const org = await api.createOrganization({
        name: name.trim(),
        description: description.trim(),
        contacts: contacts.trim() || null,
      });
      onCreated(org);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : O.sendFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={onSubmit}>
      <h2>{O.title}</h2>
      <p className="muted">
        {O.note}
      </p>

      <label className="field">
        <span>{O.name}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={250} />
      </label>
      <label className="field">
        <span>{O.description}</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={4} />
      </label>
      <label className="field">
        <span>{O.contacts}</span>
        <input
          value={contacts}
          onChange={(e) => setContacts(e.target.value)}
          placeholder={O.contactsPlaceholder}
        />
      </label>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            {T.cancel}
          </button>
        )}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? O.sending : O.send}
        </button>
      </div>
    </form>
  );
}
