'use client';
import { useParams } from 'next/navigation';
import { ExcelImport } from '@/components/content/ExcelImport';

export default function ExcelPage() {
  const { id } = useParams();
  return <ExcelImport key={id} deckId={id} />;
}