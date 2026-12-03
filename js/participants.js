window.PARTICIPANTS = [
  { id: 'ramos',   name: 'Ramos',   photo: 'assets/participants/ramos.webp', color: '#ef5350' },
  { id: 'ferraz',  name: 'Ferraz',  photo: 'assets/participants/ferraz.webp', color: '#42a5f5' },
  { id: 'vasques', name: 'Vasques', photo: 'assets/participants/vasques.webp', color: '#66bb6a' },
  { id: 'guedes',  name: 'Guedes',  photo: 'assets/participants/guedes.webp', color: '#ffca28' },
  { id: 'paulo',   name: 'Paulo',   photo: 'assets/participants/paulo.webp', color: '#ab79e8' },
  { id: 'ph',      name: 'PH',      photo: 'assets/participants/ph.webp', color: '#26c6da' },
  { id: 'pg',      name: 'PG',      photo: 'assets/participants/pg.webp', color: '#f78cb2' },
  { id: 'leon',    name: 'Leon',    photo: 'assets/participants/leon.webp', color: '#ff8a45' },
  { id: 'felps',   name: 'Felps',   photo: 'assets/participants/felps.webp', color: '#a5d65c' },
  { id: 'batalha', name: 'Batalha', photo: 'assets/participants/batalha.webp', color: '#8194ff' },
  { id: 'joao',    name: 'João',    photo: 'assets/participants/joao.webp', color: '#d7a377' },
  { id: 'alleka',  name: 'Alleka',  photo: 'assets/participants/alleka.webp', color: '#ef76e7' }
];

window.ACCESS_CODES = Object.freeze({
  "191919": "leon",
  "214647": "ferraz",
  "293712": "pg",
  "357666": "ph",
  "461132": "batalha",
  "522646": "alleka",
  "633440": "joao",
  "684205": "vasques",
  "758997": "guedes",
  "927352": "felps",
  "955726": "paulo",
  "962905": "ramos"
});
window.participantFromCode = code => /^[0-9]{6}$/.test(code) ? ACCESS_CODES[code] || null : null;
