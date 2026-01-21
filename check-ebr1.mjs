import { readFileSync } from 'fs';

const data = JSON.parse(readFileSync('./client/public/data.json', 'utf-8'));
const ebr1 = data.equipes.find(e => e.id === 'EBR1');

console.log(`EBR1: ${ebr1.nome} - Total: ${ebr1.total} membros`);
console.log('\nMembros:');
ebr1.membros.forEach((m, i) => {
  console.log(`  ${i+1}. ${m.nome} (${m.origem})`);
});

console.log('\n--- Todas as equipes ---');
data.equipes.forEach(eq => {
  console.log(`${eq.nome}: ${eq.total} membros`);
});
