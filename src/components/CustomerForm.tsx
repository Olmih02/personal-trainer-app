// src/components/CustomerForm.tsx

import { useState, FormEvent } from 'react';
import api from '../api/axiosConfig';
import type { Customer } from '../types/Customer';
import styles from './CustomerForm.module.css';

/**
 * Propsit CustomerForm-komponentille:
 * @param customer?  Muokattava Customer-olio tai undefined, jos luodaan uusi
 * @param onSave     Callback, kun tallennus onnistuu (palauttaa tallennetun Customerin)
 * @param onCancel   Callback, kun käyttäjä peruuttaa lomakkeen
 */
interface Props {
  customer?: Customer;
  onSave: (saved: Customer) => void;
  onCancel: () => void;
}

/**
 * Lomake uuden tai olemassa olevan asiakkaan tietojen tallentamiseen.
 */
export function CustomerForm({ customer, onSave, onCancel }: Props) {
  // — Lomakkeen kenttien tilat (state) —————————————————————————————————
  const [firstname,   setFirstname]   = useState(customer?.firstname   || '');
  const [lastname,    setLastname]    = useState(customer?.lastname    || '');
  const [email,       setEmail]       = useState(customer?.email       || '');
  const [phone,       setPhone]       = useState(customer?.phone       || '');
  const [streetaddress, setAddress]   = useState(customer?.streetaddress || '');
  const [postcode,    setPostcode]    = useState(customer?.postcode    || '');
  const [city,        setCity]        = useState(customer?.city        || '');
  const [saving,      setSaving]      = useState(false);  // Tallennus käynnissä?

  /**
   * HandleSubmit: estää oletuskäytöksen, rakentaa payloadin ja
   * suorittaa POST- tai PUT-pyynnön riippuen, onko asiakas jo olemassa.
   */
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      // Muodostetaan data backendin odottamaan muotoon
      const payload = {
        firstname,
        lastname,
        email,
        phone,
        streetaddress,
        postcode,
        city,
      };
      // Jos customer löytyy, päivitetään (PUT), muuten luodaan uusi (POST)
      const res = customer
        ? await api.put<Customer>(`/customers/${customer.id}`, payload)
        : await api.post<Customer>('/customers', payload);

      // Kutsu parentin onSave‐callback, joka päivittää listan
      onSave(res.data);
    } catch (err) {
      console.error('Asiakkaan tallennus epäonnistui:', err);
      alert('Tallennus epäonnistui');
    } finally {
      setSaving(false);
    }
  }

  return (
    // — Taustanäkymä modalille ———————————————————————————————————————
    <div className={styles.backdrop}>
      {/* — Varsinainen lomake ——————————————————————————————————————— */}
      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Lomakkeen otsikko: luonti vs. muokkaus */}
        <h3 className={styles.title}>
          {customer ? 'Muokkaa asiakasta' : 'Uusi asiakas'}
        </h3>

        {/* — Kartoitus kenttien luontiin automaattisesti taulukosta ———————— */}
        {[
          { label: 'Etunimi',     value: firstname,    setter: setFirstname,   type: 'text' },
          { label: 'Sukunimi',    value: lastname,     setter: setLastname,    type: 'text' },
          { label: 'Sähköposti',  value: email,        setter: setEmail,       type: 'email' },
          { label: 'Puhelin',     value: phone,        setter: setPhone,       type: 'tel'  },
          { label: 'Osoite',      value: streetaddress, setter: setAddress,     type: 'text' },
          { label: 'Postinumero', value: postcode,     setter: setPostcode,    type: 'text' },
          { label: 'Kaupunki',    value: city,         setter: setCity,        type: 'text' }
        ].map(({ label, value, setter, type }) => (
          <label key={label} className={styles.label}>
            {label}
            <input
              className={styles.input}
              type={type}
              value={value}
              onChange={e => setter(e.target.value)}
              required
            />
          </label>
        ))}

        {/* — Toimintonappien kontti: Tallenna ja Peruuta ——————————————— */}
        <div className={styles.buttons}>
          {/* Tallenna-nappi: disabloitu tilapäisesti tallennuksen ajaksi */}
          <button type="submit" disabled={saving} className={styles.saveBtn}>
            {saving ? 'Tallennetaan…' : 'Tallenna'}
          </button>
          {/* Peruuta-nappi: kutsuu onCancelia */}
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
