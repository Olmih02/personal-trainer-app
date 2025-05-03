/**
 * CustomerList.tsx
 * -----------------
 * Komponentti asiakkaiden listauksen näyttämiseen suodatuksella ja lajittelulla.
 */

import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import type { Customer } from "../types/Customer";
import { formatDate } from "../utils/dateFormatter";
import styles from './CustomerList.module.css';

export function CustomerList() {
  // Komponentin tila: ladatut asiakkaat
  const [customers, setCustomers] = useState<Customer[]>([]);
  // Komponentin tila: suodatushakusana
  const [filter, setFilter] = useState('');
  // Komponentin tila: lajittelun avain (esim. 'lastname')
  const [sortKey, setSortKey] = useState<keyof Customer>('lastname');
  // Komponentin tila: lajittelusuunta ('asc' = nouseva, 'desc' = laskeva)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  /**
   * Haetaan asiakkaat komponentin latautuessa.
   * Backend palauttaa HATEOAS-muotoisen vastauksen, josta otetaan sisäkkäinen taulukko.
   */
  useEffect(() => {
    api
      .get<{ _embedded: { customers: Customer[] } }>('/customers')
      .then(res => setCustomers(res.data._embedded.customers))
      .catch(err => console.error('Asiakkaiden haku epäonnistui:', err));
  }, []);

  /**
   * Luodaan uusi taulukko asiakkaista, johon sovelletaan:
   *   1. Suodatus: hakusana vertaillaan etu- ja sukunimen yhdistelmään.
   *   2. Lajittelu: valitun avaimen ja suunnan mukaan.
   */
  const displayed = [...customers]
    .filter(c =>
      `${c.firstname} ${c.lastname}`
        .toLowerCase()
        .includes(filter.toLowerCase())
    )
    .sort((a, b) => {
      const av = String(a[sortKey]).toLowerCase();
      const bv = String(b[sortKey]).toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // JSX-rakenne: suodatus, lajittelu valinnat ja taulukko
  return (
    <section className={styles.container}>
      {/* Otsikko */}
      <h2 className={styles.header}>Asiakkaat</h2>

      {/* Suodatuskenttä */}
      <input
        type="text"
        placeholder="Suodata nimen mukaan…"
        className={styles.filterInput}
        value={filter}
        onChange={e => setFilter(e.target.value)}
      />

      {/* Lajittelukontrollit */}
      <div className="flex space-x-2 mb-4">
        {/* Valitse lajittelukenttä */}
        <select
          className={styles.select}
          value={sortKey}
          onChange={e => setSortKey(e.target.value as keyof Customer)}
        >
          <option value="firstname">Etunimi</option>
          <option value="lastname">Sukunimi</option>
          <option value="email">Sähköposti</option>
        </select>

        {/* Käännä lajittelusuuntaa */}
        <button
          className={styles.sortButton}
          onClick={() => setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))}
        >
          {sortDir === 'asc' ? '↑' : '↓'}
        </button>
      </div>
      {/* Taulukko asiakkaista */}
      <div className="overflow-x-auto">
        <table className={styles.table}>
          <thead className="bg-gray-50">
            <tr>
              <th className={styles.th}>Etunimi</th>
              <th className={styles.th}>Sukunimi</th>
              <th className={styles.th}>Sähköposti</th>
              <th className={styles.th}>Luotu</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map(c => (
              <tr key={c.id} className={styles.trHover}>
                {/* Asiakkaan tiedot */}
                <td className={styles.td}>{c.firstname}</td>
                <td className={styles.td}>{c.lastname}</td>
                <td className={styles.td}>{c.email}</td>
                <td className={styles.td}>{formatDate(c.created)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
