

import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import type { Training } from '../types/Training';
import type { Customer } from '../types/Customer';      
import { formatDate } from '../utils/dateFormatter';
import styles from './TrainingList.module.css';
import { TrainingForm } from '../components/TrainingForm';

export function TrainingList() {
  // —————— Tilat ——————
  const [trainings, setTrainings]                   = useState<Training[]>([]);
  const [customers, setCustomers]                   = useState<Customer[]>([]);
  const [filter, setFilter]                         = useState('');
  const [sortKey, setSortKey]                       = useState<string>('date');
  const [sortDir, setSortDir]                       = useState<'asc'|'desc'>('asc');
  const [showForm, setShowForm]                     = useState(false);
  const [selectedCustomerLink, setSelectedCustomerLink] = useState<string>('');

  // —————— Datahaku ——————
  useEffect(() => {
    // 1) Hae harjoitukset
    api.get<Training[]>('/gettrainings')
      .then(res => setTrainings(res.data))
      .catch(err => console.error('Treenien haku epäonnistui:', err));

    // 2) Hae asiakkaat raw‐muodossa ja kartoitus Customer‐tyyppiin
    api.get<{ _embedded: { customers: any[] } }>('/customers')
      .then(res => {
        const raw = res.data._embedded.customers;
        const list: Customer[] = raw.map(c => ({
          // peruskentät
          id:            Number(c._links.self.href.split('/').pop()),
          firstname:     c.firstname,
          lastname:      c.lastname,
          email:         c.email,
          phone:         c.phone,
          streetaddress: c.streetaddress,
          postcode:      c.postcode,
          city:          c.city,
          created:       c.created,
          // HATEOAS-linkki takaisin API:iin
          selfLink:      c._links.self.href
        }));
        setCustomers(list);
      })
      .catch(err => console.error('Asiakkaiden haku epäonnistui:', err));
  }, []);

  // —————— Sorting helper ——————
  function getByPath(obj: any, path: string) {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
  }

  // —————— Suodatus & lajittelu ——————
  const displayed = trainings
    .filter(t => t.customer != null)
    .filter(t => {
      const term = filter.toLowerCase();
      return (
        t.activity.toLowerCase().includes(term) ||
        `${t.customer!.firstname} ${t.customer!.lastname}`.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      const av = getByPath(a, sortKey);
      const bv = getByPath(b, sortKey);
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc'
          ? av.localeCompare(bv)
          : bv.localeCompare(av);
      }
      if (!isNaN(Date.parse(av)) && !isNaN(Date.parse(bv))) {
        return sortDir === 'asc'
          ? new Date(av).getTime() - new Date(bv).getTime()
          : new Date(bv).getTime() - new Date(av).getTime();
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });

  // —————— CRUD & modal controls ——————
  function openFormFor(link: string) {
    setSelectedCustomerLink(link);
    setShowForm(true);
  }

  async function handleDeleteTraining(id: number) {
    if (!window.confirm('Poistetaanko harjoitus?')) return;
    await api.delete(`/trainings/${id}`);
    setTrainings(ts => ts.filter(x => x.id !== id));
  }

  function handleSaveTraining(t: Training) {
    setTrainings(ts => [...ts, t]);
    setShowForm(false);
    setSelectedCustomerLink('');
  }

  return (
    <>
    
      {showForm && selectedCustomerLink && (
        <TrainingForm
          customerLink={selectedCustomerLink}
          onSave={handleSaveTraining}
          onCancel={() => {
            setShowForm(false);
            setSelectedCustomerLink('');
          }}
        />
      )}

      <section className={styles.container}>
        <h2 className={styles.header}>Harjoitukset</h2>

        {/* ─── Asiakas‐dropdown + Lisää treeni ─── */}
        <div className="flex items-center space-x-2 mb-4">
          <select
            className={styles.select}
            value={selectedCustomerLink}
            onChange={e => setSelectedCustomerLink(e.target.value)}
          >
            <option key="placeholder" value="">Valitse asiakas…</option>
            {customers.map(c => (
              <option key={c.selfLink} value={c.selfLink}>
                {c.firstname} {c.lastname}
              </option>
            ))}
          </select>
          <button
            disabled={!selectedCustomerLink}
            className="px-4 py-2 bg-primary text-white rounded disabled:opacity-50"
            onClick={() => openFormFor(selectedCustomerLink)}
          >
            ➕ Lisää treeni
          </button>
        </div>

        {/* ─── Suodatus ─── */}
        <input
          type="text"
          placeholder="Suodata aktiviteetin tai asiakkaan mukaan…"
          className={styles.filterInput}
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />

        {/* ─── Lajittelu ─── */}
        <div className="flex space-x-2 mb-4">
          <select
            className={styles.select}
            value={sortKey}
            onChange={e => setSortKey(e.target.value)}
          >
            <option key="date" value="date">Päivämäärä</option>
            <option key="activity" value="activity">Aktiviteetti</option>
            <option key="customer.firstname" value="customer.firstname">Etunimi</option>
            <option key="customer.lastname" value="customer.lastname">Sukunimi</option>
          </select>
          <button
            className={styles.sortButton}
            onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
          >
            {sortDir === 'asc' ? '↑' : '↓'}
          </button>
        </div>

        {/* ─── Taulukko ─── */}
        <div className="overflow-x-auto">
          <table className={styles.table}>
            <thead className="bg-gray-50">
              <tr>
                {['Päivä','Kesto','Aktiviteetti','Asiakas','Toiminnot'].map(col => (
                  <th key={col} className={styles.th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map(t => (
                <tr key={t.id} className={styles.trHover}>
                  <td className={styles.td}>{formatDate(t.date)}</td>
                  <td className={styles.td}>{t.duration} min</td>
                  <td className={styles.td}>{t.activity}</td>
                  <td className={styles.td}>
                    {t.customer!.firstname} {t.customer!.lastname}
                  </td>
                  <td className={styles.td}>
                    <button onClick={() => handleDeleteTraining(t.id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
