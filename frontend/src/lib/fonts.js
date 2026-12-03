import { Archivo, Atkinson_Hyperlegible, Gentium_Book_Plus } from 'next/font/google';

const archivo = Archivo({
  subsets: ['latin', 'vietnamese'],
  axes: ['wdth'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--ff-archivo',
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--ff-atkinson',
  preload: false,
});

const gentium = Gentium_Book_Plus({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--ff-gentium',
});

export const fontClasses = [archivo.variable, atkinson.variable, gentium.variable].join(' ');
