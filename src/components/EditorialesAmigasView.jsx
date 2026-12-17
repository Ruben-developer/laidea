import React from 'react';
import { ExternalLink } from 'lucide-react';
import { THEME } from '../constants';

const EDITORIALES = [
  {
    id: 'acratas-de-salta',
    nombre: 'Ácratas de Salta',
    lugar: 'Salta, Argentina',
    descripcion: 'Proyecto de investigación y difusión de la historia del anarquismo en Salta. Reúne prensa, estudios, perfiles y fuentes documentales.',
    url: 'https://acratasdesalta.wordpress.com/',
    logo: '/editoriales/acratas-de-salta.png',
  },
  {
    id: 'marea',
    nombre: 'M.A.R. Editorial Anarquista',
    lugar: 'Santiago, Chile',
    descripcion: 'Editorial anarquista chilena. Cuadernillos de historia y praxis para leer, imprimir y circular.',
    url: 'https://marea.antarquia.cl/',
    logo: '/editoriales/marea.png',
  },
  {
    id: 'crimental',
    nombre: 'Ediciones Crimental',
    lugar: 'Chile',
    descripcion: 'Ediciones libertarias y antiautoritarias. Textos de teoría, historia y conflicto social.',
    url: 'https://edicionescrimental.wordpress.com/',
    logo: '/editoriales/crimental.png',
  },
  {
    id: 'gato-negro',
    nombre: 'Editorial Gato Negro',
    lugar: 'Chile',
    descripcion: 'Editorial anarquista dedicada a la difusión de textos históricos y teóricos en formato cuadernillo.',
    url: '',
    logo: '/editoriales/gato-negro.png',
  },
];

const Logo = ({ nombre, logo, darkMode }) => {
  const [failed, setFailed] = React.useState(false);
  const initials = nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  if (!failed) {
    return (
      <img
        src={logo}
        alt={`Logo de ${nombre}`}
        className="w-full h-full object-contain p-4"
        loading="lazy"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className={`w-full h-full flex items-center justify-center text-3xl font-display tracking-widest ${darkMode ? 'text-red-300' : 'text-amber-800'}`}>
      {initials}
    </div>
  );
};

const EditorialesAmigasView = ({ darkMode }) => {
  const cardClass = darkMode ? THEME.dark.card : THEME.light.card;
  const muted = darkMode ? 'text-gray-400' : 'text-amber-700';
  const title = darkMode ? 'text-gray-100' : 'text-gray-800';

  return (
    <div className={`${darkMode ? 'bg-gray-900/60 border-accent/50' : 'bg-white/60 border-line'} rounded-lg shadow-lg border-2 p-6 md:p-8`}>
      <h2 className={`text-3xl md:text-4xl font-display uppercase tracking-wide mb-2 ${darkMode ? 'text-red-400' : 'text-amber-900'}`}>
        Editoriales
      </h2>
      <p className={`text-sm mb-8 max-w-3xl ${muted}`}>
        Proyectos y editoriales que comparten, editan y cuidan memoria anarquista. Esta sección reúne sus aportes y deja espacio para sus logos y enlaces.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {EDITORIALES.map((ed) => (
          <article key={ed.id} className={`${cardClass} border-2 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all flex flex-col`}>
            <div className={`h-44 flex items-center justify-center border-b-2 ${darkMode ? 'bg-black/20 border-accent/50' : 'bg-amber-50 border-line'}`}>
              <Logo nombre={ed.nombre} logo={ed.logo} darkMode={darkMode} />
            </div>
            <div className="p-5 flex flex-col gap-2 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className={`text-xl font-display uppercase tracking-wide ${title}`}>{ed.nombre}</h3>
                  <p className={`text-xs font-mono uppercase tracking-wider mt-1 ${muted}`}>{ed.lugar}</p>
                </div>
              </div>
              <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {ed.descripcion}
              </p>
              {ed.url ? (
                <a
                  href={ed.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-auto inline-flex items-center gap-2 text-sm font-medium pt-2 ${darkMode ? 'text-red-400 hover:text-red-300' : 'text-amber-800 hover:text-amber-950'}`}
                >
                  <ExternalLink size={14} />
                  Visitar sitio
                </a>
              ) : (
                <span className={`mt-auto inline-flex items-center gap-2 text-sm pt-2 ${muted}`}>
                  Enlace pendiente
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default EditorialesAmigasView;
