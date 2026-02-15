import { Character } from '@/types';

export function exportCharactersToCSV(characters: Character[], selectedUrls: string[]): void {
  const selectedCharacters = characters.filter((char) => selectedUrls.includes(char.url));
  
  if (selectedCharacters.length === 0) {
    alert('No characters selected for export');
    return;
  }

  const headers = ['Name', 'Height', 'Mass', 'Hair Color', 'Skin Color', 'Eye Color', 'Birth Year', 'Gender', 'Homeworld'];
  const rows = selectedCharacters.map((char) => [
    char.name,
    char.height,
    char.mass,
    char.hair_color,
    char.skin_color,
    char.eye_color,
    char.birth_year,
    char.gender,
    char.homeworld || 'Unknown',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `star-wars-characters-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportCharactersToJSON(characters: Character[], selectedUrls: string[]): void {
  const selectedCharacters = characters.filter((char) => selectedUrls.includes(char.url));
  
  if (selectedCharacters.length === 0) {
    alert('No characters selected for export');
    return;
  }

  const jsonContent = JSON.stringify(selectedCharacters, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `star-wars-characters-${new Date().toISOString().split('T')[0]}.json`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
