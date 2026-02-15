import { Suspense } from 'react';
import { Container, CircularProgress, Box } from '@mui/material';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import { fetchCharactersWithDetails } from '@/lib/api-server';

// Dynamic import for better code splitting and performance
const CharacterDirectoryServer = dynamic(
  () => import('@/components/CharacterDirectoryServer'),
  {
    loading: () => (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    ),
    ssr: true, // Enable SSR for initial load
  }
);

export const revalidate = 300; // Revalidate every 5 minutes

async function CharactersContent() {
  const initialData = await fetchCharactersWithDetails();
  
  return <CharacterDirectoryServer initialData={initialData} />;
}

export default async function Home() {
  return (
    <main>
      <Header />
      <Container 
        maxWidth="xl" 
        sx={{ 
          py: { xs: 2, sm: 3, md: 4 },
          px: { xs: 1, sm: 2, md: 3 }
        }}
      >
        <Suspense fallback={
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
            <CircularProgress />
          </Box>
        }>
          <CharactersContent />
        </Suspense>
      </Container>
    </main>
  );
}
