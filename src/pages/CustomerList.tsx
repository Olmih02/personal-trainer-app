// src/pages/CustomerList.tsx

import { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import type { Customer } from '../types/Customer';
import { formatDate } from '../utils/dateFormatter';
import styles from './CustomerList.module.css';
import { CustomerForm } from '../components/CustomerForm';

/** 
 * Rajapinnan “raw” asiakas‐olio, sellainen kuin Spring Data REST palauttaa,
 * sisältää mm. _links.self.href -kentän, josta poimitaan id ja selfLink.
 */
interface RawCustomer {
  firstname:     string;
  lastname:      string;
  email:         string;
  phone:         string;
  streetaddress: string;
  postcode:      string;
  city:          string;
  created:       string;
  _links: {
    self: { href: string };
  };
}

export function CustomerList() {
  // — Componentin tila (state) —————————————————————
  const [customers, setCustomers]         = useState<Customer[]>([]);           // Kaikki asiakkaat
  const [filter, setFilter]               = useState('');                       // Haku‐teksti
  const [sortKey, setSortKey]             = useState<keyof Customer>('lastname'); // Järjestelyn kenttä
  const [sortDir, setSortDir]             = useState<'asc'|'desc'>('asc');      // Järjestyssuunta
  const [showForm, setShowForm]           = useState(false);                    // Näytetäänkö lomake
  const [modalCustomer, setModalCustomer] = useState<Customer|undefined>(undefined); // Muokattava asiakas

  // — Hae asiakkaat backendistä ja map‐kaa ne Customer‐tyyppiin ——————
  useEffect(() => {
    api
      .get<{ _embedded: { customers: RawCustomer[] } }>('/customers')
      .then(res => {
        const list: Customer[] = res.data._embedded.customers.map(rc => ({
          // Poimi id URL‐linkistä
          id:            Number(rc._links.self.href.split('/').pop()),
          firstname:     rc.firstname,
          lastname:      rc.lastname,
          email:         rc.email,
          phone:         rc.phone,
          streetaddress: rc.streetaddress,
          postcode:      rc.postcode,
          city:          rc.city,
          created:       rc.created,
          // Itse linkki, jota käytetään formissa PUT/POST
          selfLink:      rc._links.self.href
        }));
        setCustomers(list);
      })
      .catch(err => console.error('Asiakkaiden haku epäonnistui:', err));
  }, []);

  // — Suodatus ja lajittelu ————————————————————————
  const displayed = [...customers]
    // 1) Hae ne, joiden nimi sisältää filter‐tekstin
    .filter(c =>
      `${c.firstname} ${c.lastname}`.toLowerCase()
        .includes(filter.toLowerCase())
    )
    // 2) Järjestä valitun kentän mukaan asc/desc
    .sort((a, b) => {
      const av = String(a[sortKey]).toLowerCase();
      const bv = String(b[sortKey]).toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // — CRUD‐toiminnot ja lomakkeen kontrollit ————————————

  /** Avaa tyhjän lomakkeen uuden asiakkaan luomista varten */
  function handleNew() {
    setModalCustomer(undefined);
    setShowForm(true);
  }

  /** Avaa muokkauslomakkeen valitun asiakkaan tiedoilla */
  function handleEdit(c: Customer) {
    setModalCustomer(c);
    setShowForm(true);
  }

  /** Lähetä DELETE‐pyyntö ja poista state‐listalta */
  async function handleDelete(id: number) {
    if (!window.confirm('Haluatko varmasti poistaa asiakkaan?')) return;
    await api.delete(`/customers/${id}`);
    setCustomers(cs => cs.filter(x => x.id !== id));
  }

  /**
   * Callback CustomerFormista:
   * - jos modalCustomer on määritelty, päivitä olemassa oleva oliota
   * - muuten lisää uusi state‐listaan
   */
  function handleSave(c: Customer) {
    setShowForm(false);
    if (modalCustomer) {
      setCustomers(cs => cs.map(x => x.id === c.id ? c : x));
    } else {
      setCustomers(cs => [...cs, c]);
    }
  }

  // — JSX‐renderöinti —————————————————————————————
  return (
    <>
      {/* Modal‐lomake, näkyvissä jos showForm on true */}
      {showForm && (
        <CustomerForm
          customer={modalCustomer}
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      )}

      <section className={styles.container}>
        {/* Otsikko ja uusi asiakas ‐nappi */}
        <h2 className={styles.header}>Asiakkaat</h2>
        <button
          className="mb-4 px-4 py-2 bg-secondary text-white rounded"
          onClick={handleNew}
        >
          Uusi asiakas
        </button>

        {/* Haku‐input */}
        <input
          type="text"
          placeholder="Suodata nimellä…"
          className={styles.filterInput}
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />

        {/* Järjestely‐kontrollit */}
        <div className="flex space-x-2 mb-4">
          <select
            className={styles.select}
            value={sortKey}
            onChange={e => setSortKey(e.target.value as keyof Customer)}
          >
            <option key="firstname" value="firstname">Etunimi</option>
            <option key="lastname"  value="lastname">Sukunimi</option>
            <option key="email"     value="email">Sähköposti</option>
          </select>
          <button
            className={styles.sortButton}
            onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
          >
            {sortDir === 'asc' ? '↑' : '↓'}
          </button>
        </div>

        {/* Taulukko suodatetuille ja järjestetyille asiakkaille */}
        <div className="overflow-x-auto">
          <table className={styles.table}>
            <thead className="bg-gray-50">
              <tr>
                {[
                  'Etunimi','Sukunimi','Sähköposti',
                  'Puhelin','Osoite','Postinumero',
                  'Kaupunki','Luotu','Toiminnot'
                ].map(col => (
                  <th key={col} className={styles.th}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map(c => (
                <tr key={c.id} className={styles.trHover}>
                  <td className={styles.td}>{c.firstname}</td>
                  <td className={styles.td}>{c.lastname}</td>
                  <td className={styles.td}>{c.email}</td>
                  <td className={styles.td}>{c.phone}</td>
                  <td className={styles.td}>{c.streetaddress}</td>
                  <td className={styles.td}>{c.postcode}</td>
                  <td className={styles.td}>{c.city}</td>
                  <td className={styles.td}>{formatDate(c.created)}</td>
                  <td className={styles.td}>
                    <button onClick={() => handleEdit(c)}>✏️</button>
                    <button onClick={() => handleDelete(c.id)}>🗑️</button>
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
