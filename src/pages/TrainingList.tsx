/**
 * @file TrainingList.tsx
 * @description Näyttää harjoitusten listauksen: haku, lajittelu ja taulukko.
 */

import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import type { Training } from '../types/Training';
import { formatDate } from '../utils/dateFormatter';
// Tuo CSS-moduuli
import styles from './TrainingList.module.css';

export function TrainingList() {
  // —————— Komponentin tilat ——————
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [filter, setFilter] = useState('');
  const [sortKey, setSortKey] = useState<string>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  // —————— Datahaku ——————
  useEffect(() => {
    api
      .get<Training[]>('/gettrainings')
      .then(res => setTrainings(res.data))
      .catch(err => console.error('Error fetching trainings:', err));
  }, []);

  // —————— Apufunktio dot-path-hakua varten ——————
  function getByPath(obj: any, path: string) {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
  }

  // —————— Suodatus ja lajittelu ——————
  const displayed = trainings
    .filter(t =>
      t.activity.toLowerCase().includes(filter.toLowerCase()) ||
      `${t.customer.firstname} ${t.customer.lastname}`
        .toLowerCase()
        .includes(filter.toLowerCase())
    )
    .sort((a, b) => {
      const av = getByPath(a, sortKey);
      const bv = getByPath(b, sortKey);
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc'
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      }
      if (!isNaN(Date.parse(av)) && !isNaN(Date.parse(bv))) {
        const na = new Date(av).getTime();
        const nb = new Date(bv).getTime();
        return sortDir === 'asc' ? na - nb : nb - na;
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });

  // —————— JSX-renderöinti ——————
  return (
    <section className={styles.container}>
      <h2 className={styles.header}>Harjoitukset</h2>

      {/* Suodatus-input */}
      <input
        type="text"
        placeholder="Suodata aktiviteettin tai asiakkaan mukaan…"
        className={styles.filterInput}
        value={filter}
        onChange={e => setFilter(e.target.value)}
      />

      {/* Lajittelu-valinnat */}
      <div className={styles.controls}>
        <select
          className={styles.select}
          value={sortKey}
          onChange={e => setSortKey(e.target.value)}
        >
          <option value="date">Päivämäärä</option>
          <option value="activity">Aktiviteetti</option>
          <option value="customer.firstname">Asiakkaan Etunimi</option>
          <option value="customer.lastname">Asiakkaan Sukunimi</option>
        </select>
        <button
          className={styles.sortButton}
          onClick={() => setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))}
        >
          {sortDir === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      {/* Taulukko */}
      <div className="overflow-x-auto">
        <table className={styles.table}>
          <thead className="bg-gray-50">
            <tr>
              <th className={styles.th}>Päivämäärä</th>
              <th className={styles.th}>Aktiviteetti</th>
              <th className={styles.th}>Asiakas</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map(t => (
              <tr key={t.id} className={styles.trHover}>
                <td className={styles.td}>{formatDate(t.date)}</td>
                <td className={styles.td}>{t.activity}</td>
                <td className={styles.td}>
                  {t.customer.firstname} {t.customer.lastname}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
