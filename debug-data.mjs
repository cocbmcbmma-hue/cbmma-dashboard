import { readFileSync } from 'fs';

const data = JSON.parse(readFileSync('./client/public/data.json', 'utf-8'));

console.log('=== DEBUG DATA.JSON ===');
console.log('Resumo:', JSON.stringify(data.resumo, null, 2));
console.log('\nRecursos.militares:', JSON.stringify(data.recursos.militares, null, 2));
console.log('\nTotal de equipes:', data.equipes.length);
console.log('\nTotal de viaturas:', data.recursos.viaturas.length);
console.log('\nPrimeira viatura:', JSON.stringify(data.recursos.viaturas[0], null, 2));
