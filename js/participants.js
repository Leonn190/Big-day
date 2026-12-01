/* Substitua os exemplos por integrantes reais. Mantenha IDs estáveis. Foto opcional: assets/foto.jpg. */
window.PARTICIPANTS = Array.from({length: 14}, (_, i) => ({id: `demo-${String(i+1).padStart(2,'0')}`, name: `Exemplo ${String(i+1).padStart(2,'0')}`, photo: '', demo: true}));
