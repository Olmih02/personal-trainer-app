

import { useState, FormEvent } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import api from '../api/axiosConfig';
import type { Training } from '../types/Training';
import styles from './TrainingForm.module.css';

/**
 * Propsit TrainingForm-komponentille:
 * @param customerLink  HATEOAS-linkki asiakkaaseen (esim. ".../api/customers/123")
 * @param onSave        Callback, kun uusi harjoitus on tallennettu takaisin listaan
 * @param onCancel      Callback, kun käyttäjä peruuttaa lomakkeen
 */
interface Props {
  customerLink: string;
  onSave: (saved: Training) => void;
  onCancel: () => void;
}

/**
 * Komponentti uuden harjoituksen lisäämiseen. Näyttää modaalilomakkeen
 * jossa voi valita päivämäärän, keston ja aktiviteetin.
 */
export function TrainingForm({ customerLink, onSave, onCancel }: Props) {
  // — Lomakkeen kenttien tilat (state)
  const [date, setDate]         = useState<Date>(new Date()); // aluksi nykyhetki
  const [duration, setDuration] = useState<number>(30);       // oletuskesto 30 min
  const [activity, setActivity] = useState<string>('');       // aktiviteettiteksti
  const [saving, setSaving]     = useState(false);            // tallennus käynnissä

  /**
   * Lomakkeen submit-käsittelijä. Estää oletuskäytöksen,
   * lähettää POST-pyynnön ja kutsuu onSave-callbackia.
   */
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      // Muodosta payload back-endin odottamaan muotoon
      const payload = {
        date:     date.toISOString(),  // ISO-muoto: "2025-05-04T17:50:00.000Z"
        duration,                     // kesto numeroarvona
        activity,                     // aktiviteetin nimi
        customer: customerLink        // HATEOAS-linkki asiakkaaseen
      };
      // Lähetä pyyntö ja odota vastaus
      const res = await api.post<Training>('/trainings', payload);
      // Onnistumisen jälkeen palauta uusi Training listaan
      onSave(res.data);
    } catch (err) {
      console.error('Harjoituksen tallennus epäonnistui:', err);
      alert('Harjoituksen tallennus epäonnistui');
    } finally {
      setSaving(false);
    }
  }

  return (
    // — Modaalitaustan div, sijoittaa lomakkeen keskiöön ruudulle
    <div className={styles.backdrop}>
      {/* Lomake-elementti, jossa on omat tyyliluokat */}
      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Lomakkeen otsikko */}
        <h3 className={styles.title}>Uusi harjoitus</h3>

        {/* Päivämäärä- ja aika-valitsin */}
        <label className={styles.label}>
          Päivämäärä & aika
          <DatePicker
            selected={date}
            onChange={d => d && setDate(d)}
            showTimeSelect
            dateFormat="dd.MM.yyyy HH:mm"
            className={styles.input}
          />
        </label>

        {/* Kesto-syötekenttä */}
        <label className={styles.label}>
          Kesto (min)
          <input
            type="number"
            className={styles.input}
            value={duration}
            onChange={e => setDuration(Number(e.target.value))}
            min={1}
            required
          />
        </label>

        {/* Aktiviteetti-syötekenttä */}
        <label className={styles.label}>
          Aktiviteetti
          <input
            type="text"
            className={styles.input}
            value={activity}
            onChange={e => setActivity(e.target.value)}
            required
          />
        </label>

        {/* Lomakkeen toiminnot: Tallenna / Peruuta */}
        <div className={styles.buttons}>
          <button
            type="submit"
            disabled={saving}
            className={styles.saveBtn}
          >
            {saving ? 'Tallennetaan…' : 'Tallenna'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className={styles.cancelBtn}
          >
            Peruuta
          </button>
        </div>
      </form>
    </div>
  );
}
