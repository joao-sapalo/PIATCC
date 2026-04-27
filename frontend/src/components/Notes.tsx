import React, { useState, useEffect, useRef } from 'react';
import { Save, FileText, Download, FilePlus, Trash2, File } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

const Notes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedNotes = localStorage.getItem('piatcc_notes');
    if (savedNotes) {
      const parsed = JSON.parse(savedNotes);
      setNotes(parsed);
      if (parsed.length > 0) {
        setActiveNote(parsed[0]);
        setTitle(parsed[0].title);
        setContent(parsed[0].content);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('piatcc_notes', JSON.stringify(notes));
  }, [notes]);

  const createNewNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Sem título',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes([newNote, ...notes]);
    setActiveNote(newNote);
    setTitle(newNote.title);
    setContent('');
    setIsEditing(true);
  };

  const saveNote = () => {
    if (!activeNote) return;
    
    const updatedNotes = notes.map(n => 
      n.id === activeNote.id 
        ? { ...n, title, content, updatedAt: new Date().toISOString() }
        : n
    );
    setNotes(updatedNotes);
    setActiveNote({ ...activeNote, title, content, updatedAt: new Date().toISOString() });
    setIsEditing(false);
  };

  const deleteNote = (id: string) => {
    const filtered = notes.filter(n => n.id !== id);
    setNotes(filtered);
    if (activeNote?.id === id) {
      if (filtered.length > 0) {
        setActiveNote(filtered[0]);
        setTitle(filtered[0].title);
        setContent(filtered[0].content);
      } else {
        setActiveNote(null);
        setTitle('');
        setContent('');
      }
    }
  };

  const selectNote = (note: Note) => {
    setActiveNote(note);
    setTitle(note.title);
    setContent(note.content);
    setIsEditing(false);
  };

  const exportToWord = () => {
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>${title}</title></head>
      <body style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6;">
        <h1 style="color: #1e293b;">${title}</h1>
        <pre style="white-space: pre-wrap; font-family: Arial, sans-serif;">${content}</pre>
      </body>
      </html>
    `;
    
    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title || 'documento'}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    const printContent = document.createElement('div');
    printContent.innerHTML = `
      <div style="font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto;">
        <h1 style="color: #1e293b; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">${title}</h1>
        <pre style="white-space: pre-wrap; font-family: Arial, sans-serif; line-height: 1.8; margin-top: 20px;">${content}</pre>
      </div>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${title || 'Documento'}</title>
            <style>
              @media print {
                body { margin: 0; }
              }
            </style>
          </head>
          <body>${printContent.innerHTML}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-140px)] page-enter">
      {/* Sidebar - Notes list */}
      <div className="w-72 shrink-0 flex flex-col card">
        <div className="p-4 border-b border-slate-200 dark:border-ink-900">
          <button
            onClick={createNewNote}
            className="w-full btn-primary py-2.5 flex items-center justify-center gap-2"
          >
            <FilePlus size={18} />
            Nova Nota
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {notes.length === 0 ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500">
              <FileText size={40} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">Sem notas ainda</p>
              <p className="text-xs mt-1">Crie uma nova nota para começar</p>
            </div>
          ) : (
            notes.map(note => (
              <div
                key={note.id}
                onClick={() => selectNote(note)}
                className={`p-3 rounded-xl cursor-pointer transition-all group ${
                  activeNote?.id === note.id
                    ? 'bg-brand-500/10 border border-brand-500/20'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className={`text-sm font-bold truncate ${
                      activeNote?.id === note.id ? 'text-brand-600' : 'text-slate-800 dark:text-white'
                    }`}>
                      {note.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                      {new Date(note.updatedAt).toLocaleDateString('pt-PT', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-rose-500 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                {note.content && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                    {note.content.substring(0, 80)}...
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main editor area */}
      <div className="flex-1 card flex flex-col">
        {activeNote ? (
          <>
            <div className="p-4 border-b border-slate-200 dark:border-ink-900 flex items-center justify-between">
              <input
                type="text"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setIsEditing(true); }}
                placeholder="Título da nota..."
                className="text-lg font-bold bg-transparent border-none outline-none text-slate-800 dark:text-white w-full"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isEditing 
                      ? 'bg-brand-500 text-white' 
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isEditing ? 'A editar' : 'Visualizar'}
                </button>
                <button
                  onClick={saveNote}
                  disabled={!isEditing}
                  className="p-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-hidden">
              {isEditing ? (
                <textarea
                  value={content}
                  onChange={(e) => { setContent(e.target.value); setIsEditing(true); }}
                  placeholder="Escreva os seus apontamentos aqui..."
                  className="w-full h-full resize-none bg-transparent border-none outline-none text-slate-700 dark:text-slate-200 leading-relaxed"
                  style={{ minHeight: '300px' }}
                />
              ) : (
                <div 
                  ref={printRef}
                  className="prose max-w-none text-slate-700 dark:text-slate-200 whitespace-pre-wrap"
                >
                  {content || <span className="text-slate-400 italic">Sem conteúdo...</span>}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-ink-900 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Última edição: {new Date(activeNote.updatedAt).toLocaleString('pt-PT')}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportToWord}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all text-sm font-semibold"
                >
                  <File size={18} />
                  Word
                </button>
                <button
                  onClick={exportToPDF}
                  className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-all text-sm font-semibold"
                >
                  <Download size={18} />
                  PDF
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <FileText size={64} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
              <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Bloco de Notas</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Crie notas e exporte para Word ou PDF</p>
              <button
                onClick={createNewNote}
                className="btn-primary px-6 py-3"
              >
                <FilePlus size={20} className="mr-2" />
                Criar Primeira Nota
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notes;