import { useState, type FormEvent } from 'react';
import { api, ApiError } from '../api';
import type { Organization } from '../types';

interface Props {
  onCreated: (org: Organization) => void;
  onCancel?: () => void;
}

export function OrganizationForm({ onCreated, onCancel }: Props) {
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
      setError(err instanceof ApiError ? err.message : 'Не удалось отправить заявку');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={onSubmit}>
      <h2>Заявка на организацию</h2>
      <p className="muted">
        Модератор проверит организацию. После подтверждения вы сможете публиковать мероприятия от её имени.
      </p>

      <label className="field">
        <span>Название *</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={250} />
      </label>
      <label className="field">
        <span>Описание *</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} required rows={4} />
      </label>
      <label className="field">
        <span>Контакты</span>
        <input
          value={contacts}
          onChange={(e) => setContacts(e.target.value)}
          placeholder="Телефон, email, сайт или соцсети"
        />
      </label>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Отмена
          </button>
        )}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Отправка…' : 'Отправить заявку'}
        </button>
      </div>
    </form>
  );
}
