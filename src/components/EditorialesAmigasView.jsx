import React, { useMemo, useState } from 'react';
import { ExternalLink, BookOpen, X } from 'lucide-react';
import { THEME } from '../constants';
import { EDITORIALES } from '../data/editoriales';
import { getAllBooks } from '../utils/library';

const PRIORIDAD = ['marea', 'acratas-de-salta', 'gato-negro', 'crimental'];

const norm = (s) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const tokens = (s) => new Set(norm(s).split(' ').filter((w) => w.length > 2));

const scoreMatch = (book, sourceFilename) => {
  const bName = norm((book.filename || '').replace(/\.pdf$/i, ''));
  const bTitle = norm(book.title || '');
  const sName = norm((sourceFilename || '').replace(/\.pdf$/i, ''));
  if (!sName) return 0;
  if (bName && bName === sName) return 1;
  if (bName && sName.length >= 12 && (bName.includes(sName) || sName.includes(bName))) return 0.96;
  // comparar por titulo extraido del source
  const parts = sourceFilename.replace(/\.pdf$/i, '').split(/\s+-\s+/);
  const sTitle = norm(parts[0] || '');
  const sTitleTokens = tokens(sTitle);
  if (bTitle && sTitle && sTitleTokens.size >= 3) {
    if (bTitle === sTitle) return 0.94;
    const shorter = bTitle.length <= sTitle.length ? bTitle : sTitle;
    const longer = bTitle.length > sTitle.length ? bTitle : sTitle;
    if (longer.includes(shorter) && shorter.length >= Math.max(12, longer.length * 0.6)) return 0.9;
  }
  // solapamiento de tokens (nombre completo)
  const a = tokens(bName || bTitle);
  const b = tokens(sName);
  if (a.size < 3 || b.size < 3) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  const ratio = inter / Math.min(a.size, b.size);
  const unionRatio = inter / Math.max(a.size, b.size);
  if (ratio >= 0.85 && unionRatio >= 0.5) return ratio;
  return 0;
};

const ownerForBook = (book) => {
  if (!book) return null;
  let bestId = null;
  let bestScore = 0;
  for (const id of PRIORIDAD) {
    const ed = EDITORIALES.find((e) => e.id === id);
    if (!ed) continue;
    for (const fn of ed.filenames) {
      const sc = scoreMatch(book, fn);
      if (sc > bestScore) {
        bestScore = sc;
        bestId = id;
      }
      if (bestScore >= 1) return bestId;
    }
  }
  return bestScore >= 0.85 ? bestId : null;
};

const matchesEditorial = (book, editorial, ownerCache) => {
  if (!book) return false;
  if (book.origen) return book.origen === editorial.origen;
  return ownerCache.get(book) === editorial.id;
};

const Logo = ({ nombre, logo, darkMode }) => {
  const [failed, setFailed] = useState(false);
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

const EditorialModal = ({ editorial, books, darkMode, onClose, onRead }) => {
  const cardClass = darkMode ? THEME.dark.card : THEME.light.card;
  const muted = darkMode ? 'text-gray-400' : 'text-amber-700';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={editorial.nombre}>
      <button className="absolute inset-0 bg-black/60" onClick={onClose} aria-label="Cerrar" />
      <div className={`relative w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-lg border-2 shadow-2xl flex flex-col ${darkMode ? 'bg-gray-900 border-accent/50' : 'bg-[#f6f0e4] border-line'}`}>
        <div className={`flex items-start justify-between gap-4 p-5 border-b-2 ${darkMode ? 'border-accent/50' : 'border-line'}`}>
          <div className="flex items-center gap-4 min-w-0">
            <div className={`w-16 h-16 shrink-0 rounded overflow-hidden border ${darkMode ? 'border-accent/50 bg-white' : 'border-line bg-white'}`}>
              <Logo nombre={editorial.nombre} logo={editorial.logo} darkMode={darkMode} />
            </div>
            <div className="min-w-0">
              <h3 className={`text-2xl font-display uppercase tracking-wide ${darkMode ? 'text-red-400' : 'text-amber-900'}`}>{editorial.nombre}</h3>
              <p className={`text-xs font-mono uppercase tracking-wider mt-1 ${muted}`}>{editorial.lugar} · {books.length} {books.length === 1 ? 'texto en la biblioteca' : 'textos en la biblioteca'}</p>
            </div>
          </div>
          <button onClick={onClose} className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-amber-100 text-amber-900'}`} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          {books.length === 0 ? (
            <p className={`text-sm ${muted}`}>Todavía no hay textos de esta editorial en la biblioteca.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {books.map((book) => (
                <div key={`${book.filename}-${book.title}`} className={`${cardClass} border rounded-lg p-4 flex flex-col gap-2`}>
                  <div>
                    <p className={`font-semibold leading-snug ${darkMode ? 'text-gray-100' : 'text-gray-800'}`}>{book.title}</p>
                    <p className={`text-sm ${muted}`}>{book.author || 'Autor desconocido'}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 mt-auto">
                    <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-amber-100 text-amber-800'}`}>{book.category}</span>
                    {book.filename ? (
                      <button
                        onClick={() => onRead(book)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg ${darkMode ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-amber-700 text-amber-50 hover:bg-amber-800'}`}
                      >
                        <BookOpen size={12} />
                        Leer
                      </button>
                    ) : (
                      <span className={`text-xs ${muted}`}>Sin PDF</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const EditorialesAmigasView = ({ darkMode, regionData, onRead = () => {} }) => {
  const [selected, setSelected] = useState(null);
  const cardClass = darkMode ? THEME.dark.card : THEME.light.card;
  const muted = darkMode ? 'text-gray-400' : 'text-amber-700';
  const title = darkMode ? 'text-gray-100' : 'text-gray-800';

  const allBooks = useMemo(() => getAllBooks(regionData || {}), [regionData]);

  const booksByEditorial = useMemo(() => {
    const ownerCache = new Map();
    for (const b of allBooks) ownerCache.set(b, ownerForBook(b));
    const map = {};
    for (const ed of EDITORIALES) {
      map[ed.id] = allBooks.filter((b) => matchesEditorial(b, ed, ownerCache));
    }
    return map;
  }, [allBooks]);

  const selectedBooks = selected ? (booksByEditorial[selected.id] || []) : [];

  return (
    <div className={`${darkMode ? 'bg-gray-900/60 border-accent/50' : 'bg-white/60 border-line'} rounded-lg shadow-lg border-2 p-6 md:p-8`}>
      <h2 className={`text-3xl md:text-4xl font-display uppercase tracking-wide mb-2 ${darkMode ? 'text-red-400' : 'text-amber-900'}`}>
        Editoriales
      </h2>
      <p className={`text-sm mb-8 max-w-3xl ${muted}`}>
        Proyectos y editoriales que comparten, editan y cuidan memoria anarquista. Haz clic en una editorial para ver sus textos en la biblioteca.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {EDITORIALES.map((ed) => {
          const count = (booksByEditorial[ed.id] || []).length;
          return (
            <button
              key={ed.id}
              type="button"
              onClick={() => setSelected(ed)}
              className={`${cardClass} border-2 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all flex flex-col text-left`}
            >
              <div className={`h-44 flex items-center justify-center border-b-2 ${darkMode ? 'bg-white border-accent/50' : 'bg-white border-line'}`}>
                <Logo nombre={ed.nombre} logo={ed.logo} darkMode={darkMode} />
              </div>
              <div className="p-5 flex flex-col gap-2 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className={`text-xl font-display uppercase tracking-wide ${title}`}>{ed.nombre}</h3>
                    <p className={`text-xs font-mono uppercase tracking-wider mt-1 ${muted}`}>{ed.lugar}</p>
                  </div>
                  <span className={`shrink-0 text-[10px] font-mono uppercase tracking-wider px-2 py-1 rounded ${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-amber-100 text-amber-800'}`}>
                    {count} {count === 1 ? 'texto' : 'textos'}
                  </span>
                </div>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {ed.descripcion}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  {ed.url ? (
                    <a
                      href={ed.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className={`inline-flex items-center gap-2 text-sm font-medium ${darkMode ? 'text-red-400 hover:text-red-300' : 'text-amber-800 hover:text-amber-950'}`}
                    >
                      <ExternalLink size={14} />
                      Visitar sitio
                    </a>
                  ) : <span />}
                  <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-amber-900'}`}>Ver textos →</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <EditorialModal
          editorial={selected}
          books={selectedBooks}
          darkMode={darkMode}
          onClose={() => setSelected(null)}
          onRead={(book) => { onRead(book); setSelected(null); }}
        />
      )}
    </div>
  );
};

export default EditorialesAmigasView;
