import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/AuthContext';
import type { Dog } from '../../lib/types';
import { loadFciBreeds, normalizeBreedSearch, mixedBreedName } from '../../lib/fciBreeds';
import { ActionConfirmation } from '../../components/ActionConfirmation';
import { BreedField } from '../../components/BreedField';
import { dogAgeLabel, dogWeightLabel } from '../../lib/ownerDogFacts';
import { RouteLink } from '../../components/RouteLink';
import '../../owner-workspace.css';
import { DogPhoto } from '../../components/DogPhoto';
import { deleteDogPhoto, uploadDogPhoto, prepareDogPhoto } from '../../lib/dogPhotos';

export function DogsPage() {
  const { user } = useAuth();
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [editing, setEditing] = useState<Partial<Dog> | null>(null);

  const [deleting, setDeleting] = useState<Dog | null>(null);
  const [notice, setNotice] = useState('');
  const add = useRef<HTMLButtonElement>(null);
  const draftId = useRef<string>('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const read = useRef(0);
  const ownerId = user?.id;
  const load = useCallback(async (refresh = false) => {
    const id=++read.current;
    setLoadError(false); if (!refresh) setLoading(true);
    if (!ownerId) return;
    const { data, error } = await supabase.from('dogs').select('*').eq('owner_id', ownerId).order('created_at', { ascending: false });

    if (id !== read.current) return;
    setLoading(false);
    if (error) { setLoadError(true); setDogs([]); return; }

    setDogs((data as Dog[]) || []);
  }, [ownerId]);

  useEffect(() => {
    const generation = read;
    setDogs([]); void load();
    return () => { generation.current++; };
  }, [load]);

  const save = async (photoFile: File | null, removePhoto: boolean) => {
    if (!editing || !user) return 'Accedi di nuovo per salvare la scheda.';
    if (!editing.name?.trim()) return 'Scrivi il nome del cane.';
    if (editing.weight != null && (!Number.isFinite(editing.weight) || editing.weight < 0)) return 'Inserisci un peso positivo o lascia vuoto il campo.';

    const typedBreedName = (editing.breed || '').trim();

    if (!typedBreedName) {
      return 'Inserisci la razza del cane';
    }

    const normalizedTypedBreed = normalizeBreedSearch(typedBreedName);
    const isMixedBreed =
      normalizedTypedBreed === normalizeBreedSearch(mixedBreedName) ||
      normalizedTypedBreed === 'meticcio';

    let breedName = isMixedBreed ? mixedBreedName : typedBreedName;
    let breedSlug = isMixedBreed ? null : editing.breed_slug || null;
    let fciGroup = isMixedBreed ? null : editing.fci_group || null;

    if (!isMixedBreed && !breedSlug) {
      try {
        const allBreeds = await loadFciBreeds();
        const exactBreed = allBreeds.find(
          (breed) => normalizeBreedSearch(breed.name) === normalizedTypedBreed
        );

        if (!exactBreed) {
          return 'Seleziona la razza dai suggerimenti oppure scegli Meticcio / altra razza';
        }

        breedName = exactBreed.name;
        breedSlug = exactBreed.slug;
        fciGroup = exactBreed.fciGroup;
      } catch (error) {
        console.error('FCI breeds load error:', error);
        return 'Impossibile verificare la razza in questo momento. Riprova.';
      }
    }

    const payload = {
      owner_id: user.id,
      name: editing.name.trim(),
      breed: breedName,
      breed_slug: breedSlug,
      fci_group: fciGroup,
      age: Number(editing.age) || 0,
      birth_date: editing.birth_date || null,
      weight: editing.weight || null,
      vaccinated: editing.vaccinated || false,
      aggressive: editing.aggressive || false,
      medical_notes: editing.medical_notes || '',
    };

    let dogId = editing.id;

    if (dogId) {
      const { error } = await supabase
        .from('dogs')
        .update(payload)
        .eq('id', dogId)
        .eq('owner_id', user.id);

      if (error) {
        console.error('Dog save error:', error);
        return 'Operazione non riuscita. Riprova.';
      }
    } else {
      const { data, error } = await supabase
        .from('dogs')
        .upsert({ ...payload, id: draftId.current }, { onConflict: 'id' })
        .select('id')
        .single();

      if (error || !data) {
        console.error('Dog create error:', error);
        return 'Impossibile creare il profilo del cane. Riprova.';
      }

      dogId = data.id;
    }

    if (!dogId) {
      return 'Impossibile determinare il profilo del cane salvato';
    }

    let photoWarning = '';

    if (photoFile) {
      try {
        const oldPhotoPath = editing.photo_url || '';
        const photoPath = await uploadDogPhoto({
          file: photoFile,
          ownerId: user.id,
          dogId,
        });

        const { error } = await supabase
          .from('dogs')
          .update({ photo_url: photoPath })
          .eq('id', dogId)
          .eq('owner_id', user.id);

        if (error) throw error;

        if (oldPhotoPath && oldPhotoPath !== photoPath) {
          try {
            await deleteDogPhoto(oldPhotoPath);
          } catch (cleanupError) {
            console.warn('Old dog photo cleanup error:', cleanupError);
          }
        }
      } catch (error) {
        console.error('Dog photo upload error:', error);
        photoWarning =
          error instanceof Error
            ? `I dati del cane sono stati salvati, ma la foto non è stata caricata: ${error.message}`
            : 'I dati del cane sono stati salvati, ma la foto non è stata caricata.';
      }
    } else if (removePhoto && editing.photo_url) {
      const oldPhotoPath = editing.photo_url;

      const { error } = await supabase
        .from('dogs')
        .update({ photo_url: '' })
        .eq('id', dogId)
        .eq('owner_id', user.id);

      if (error) {
        console.error('Dog photo remove error:', error);
        photoWarning = `I dati del cane sono stati salvati, ma la foto non è stata rimossa: ${error.message}`;
      } else {
        try {
          await deleteDogPhoto(oldPhotoPath);
        } catch (cleanupError) {
          console.warn('Dog photo storage cleanup error:', cleanupError);
        }
      }
    }

    setEditing(null);
    setNotice(photoWarning || 'Scheda salvata.');
    await load(true);
  };

  const remove = async (dog: Dog) => {
    const { error } = await supabase
      .from('dogs')
      .delete()
      .eq('id', dog.id)
      .eq('owner_id', user?.id);

    if (error) {
      console.error('Dog remove error:', error);
      throw error;
    }

    try {
      await deleteDogPhoto(dog.photo_url);
    } catch (cleanupError) {
      console.warn('Dog photo cleanup after delete failed:', cleanupError);
    }

    await load(true);
    setNotice('Scheda eliminata.');
  };

  return <main className="pc-owner">
    <div className="pc-owner-wrap">
      <RouteLink className="pc-owner-back" to="/owner">Area cliente</RouteLink>
      <header className="pc-owner-heading">
        <div><h1>I miei cani</h1><p>Apri una scheda per vedere i dati e lo storico del tuo cane.</p></div>
        <button type="button" className="pc-owner-primary" ref={add} onClick={() => {
          draftId.current = crypto.randomUUID(); setNotice(''); setEditing({});
        }}><Plus size={18} aria-hidden="true"/> Aggiungi cane</button>
      </header>
      {notice && <p role="status" className="pc-owner-notice">{notice}</p>}
      {loading ? <p role="status">Caricamento dei cani…</p> : loadError ? <p role="alert">Non siamo riusciti a caricare i tuoi cani. <button className="pc-owner-link" onClick={() => void load()}>Riprova</button></p>
        : !dogs.length ? <p className="pc-owner-surface">Non hai ancora aggiunto un cane. Puoi iniziare con il suo nome e la razza.</p>
        : <div className="pc-dogs-list">{dogs.map(d => <article className="pc-dog-card" key={d.id}>
          <div className="pc-dog-thumb"><DogPhoto photoPath={d.photo_url} silhouette alt={d.name} className="pc-dog-img"/></div>
          <div className="pc-dog-summary"><h2><RouteLink to={`/owner/dogs/${d.id}`}>{d.name}</RouteLink></h2><p>{d.breed || 'Razza non indicata'}</p>
            <div className="pc-dog-facts"><span>{dogAgeLabel(d.birth_date,d.age)}</span><span aria-hidden="true">·</span><span>{dogWeightLabel(d.weight)}</span></div>
            {d.fci_group && <RouteLink className="pc-owner-link" to={`/gruppi-fci/${d.fci_group}`}>Gruppo FCI {d.fci_group}</RouteLink>}
            {(d.vaccinated || d.aggressive) && <div className="pc-dog-flags">{d.vaccinated && <span>Vaccinato</span>}{d.aggressive && <span>Reattivo con altri cani</span>}</div>}
          </div>
          <div className="pc-dog-actions"><button aria-label={`Modifica ${d.name}`} onClick={() => { setNotice(''); setEditing(d); }}><Pencil size={17} aria-hidden="true"/>Modifica</button><button aria-label={`Elimina ${d.name}`} onClick={() => { setNotice(''); setDeleting(d); }}><Trash2 size={17} aria-hidden="true"/>Elimina</button></div>
        </article>)}</div>}
    </div>
    {deleting && <ActionConfirmation title={'Eliminare la scheda di ' + deleting.name + '?'}
      description="La scheda e la sua foto verranno rimosse. L’eliminazione è definitiva."
      action="Elimina scheda" onConfirm={() => remove(deleting)} onClose={() => setDeleting(null)} fallbackFocus={add} />}
    {editing && <DogModal dog={editing} onChange={setEditing} onSave={save} onClose={() => setEditing(null)} />}
  </main>;
}

function DogModal({
  dog,
  onChange,
  onSave,
  onClose,
}: {
  dog: Partial<Dog>;
  onChange: (d: Partial<Dog>) => void;
  onSave: (photoFile: File | null, removePhoto: boolean) => Promise<string | undefined>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const element=dialog.current, previous=document.activeElement as HTMLElement | null;
    element?.showModal(); return () => { element?.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [photoPreparing, setPhotoPreparing] = useState(false);
  const [saveError, setSaveError] = useState('');
  const savingLock = useRef(false);
  const [photoError, setPhotoError] = useState('');
  const photoTask = useRef<AbortController | null>(null);
  useEffect(() => () => photoTask.current?.abort(), []);

  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(photoFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [photoFile]);

  const choosePhoto = async (file: File | null) => {
    if (!file || saving) return;
    photoTask.current?.abort();
    const task = new AbortController(); photoTask.current = task;
    setPhotoPreparing(true); setPhotoError(''); setPhotoFile(null);
    try {
      const prepared = await prepareDogPhoto(file, task.signal);
      if (task.signal.aborted) return;
      setPhotoFile(prepared); setRemovePhoto(false);
    } catch (error) {
      if (!task.signal.aborted) setPhotoError(error instanceof Error ? error.message : 'Foto non valida');
    } finally { if (!task.signal.aborted) setPhotoPreparing(false); }
  };

  const clearPhoto = () => {
    photoTask.current?.abort(); setPhotoPreparing(false); setPhotoError('');
    setPhotoFile(null); setRemovePhoto(Boolean(dog.photo_url));
  };

  const handleSave = async () => {
    if (savingLock.current || photoPreparing) return;
    if (!dog.name?.trim() || !dog.breed?.trim()) {
      const missing = !dog.name?.trim() ? 'name' : 'breed';
      setSaveError(missing === 'name' ? 'Scrivi il nome del cane.' : 'Scegli la razza del cane.');
      dialog.current?.querySelector<HTMLInputElement>(missing === 'name' ? 'input[name="dog-name"]' : '#dog-breed')?.focus();
      return;
    }
    savingLock.current = true; setSaving(true); setSaveError('');
    try {
      const message = await onSave(photoFile, removePhoto);
      if (message) setSaveError(message);
    } catch {
      setSaveError('Salvataggio non confermato. I dati sono ancora qui, puoi riprovare.');
    } finally {
      savingLock.current = false;
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} aria-labelledby="dog-editor-title" className="pc-dog-dialog" onCancel={e => { e.preventDefault(); if (!saving) onClose(); }}>
      <form noValidate onSubmit={e => { e.preventDefault(); void handleSave(); }} className="p-4 sm:p-6">
        <div className="flex justify-between items-center mb-5">
          <h2 id="dog-editor-title" className="text-xl font-bold text-stone-900">{dog.id ? 'Modifica cane' : 'Aggiungi cane'}</h2>
          <button type="button" aria-label="Chiudi modifica cane" disabled={saving} onClick={onClose} className="pc-dog-dialog-close"><X className="w-5 h-5" /></button>
        </div>
        <fieldset disabled={saving} className="space-y-3">
          <Input label="Nome del cane" name="dog-name" required value={dog.name || ''} onChange={(v) => onChange({ ...dog, name: v })} />
          <BreedField id="dog-breed" label="Razza" value={dog.breed || ''} selectedSlug={dog.breed_slug}
            onChange={(breed, match) => onChange({ ...dog, breed, breed_slug: match?.slug ?? null, fci_group: match?.fciGroup ?? null })} />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Data di nascita"
              type="date"
              value={dog.birth_date || ''}
              onChange={(v) => onChange({ ...dog, birth_date: v || null })}
            />
            <Input label="Peso (kg)" type="number" value={dog.weight ? String(dog.weight) : ''} onChange={(v) => onChange({ ...dog, weight: v === '' ? undefined : Number(v) })} />
          </div>
          <div>
            <label className="text-sm font-semibold text-stone-700">Foto</label>
            <div className="mt-1 rounded-xl border border-stone-200 bg-stone-50 p-3 flex gap-4 items-center">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-200 shrink-0">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`Anteprima ${dog.name || 'cane'}`}
                    className="w-full h-full object-cover"
                  />
                ) : !removePhoto && dog.photo_url ? (
                  <DogPhoto
                    silhouette photoPath={dog.photo_url}
                    alt={dog.name || 'Cane'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-500 text-center px-2">
                    Nessuna foto
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className="flex gap-2 flex-wrap">
                  <label className="inline-flex cursor-pointer px-3 py-2 border border-stone-300 rounded-lg text-sm font-semibold focus-within:ring-2 focus-within:ring-emerald-600">
                    {previewUrl || (!removePhoto && dog.photo_url) ? 'Cambia foto' : 'Scegli foto'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      aria-label="Foto del cane"
                      disabled={saving}
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.currentTarget.files?.[0] || null;
                        e.currentTarget.value = '';
                        void choosePhoto(file);
                      }}
                    />
                  </label>

                  {(previewUrl || (!removePhoto && dog.photo_url)) && (
                    <button
                      type="button"
                      onClick={clearPhoto}
                      disabled={saving}
                      className="px-3 py-2 border border-stone-300 text-stone-700 rounded-lg text-sm font-semibold hover:bg-white"
                    >
                      Rimuovi foto
                    </button>
                  )}
                </div>

                <p className="text-xs text-stone-500 mt-2">
                  Immagine privata. JPG, PNG o WebP fino a 8 MB; copia ottimizzata fino a 512 × 512 pixel e 160 KB. L’originale non viene caricato.
                </p>

                {photoPreparing && <p role="status" className="text-xs text-stone-600 mt-2">Preparazione della foto…</p>}
                {photoError && <p role="alert" className="text-xs text-rose-700 mt-2">{photoError}</p>}
                {photoFile && !photoPreparing && <p className="text-xs text-stone-600 mt-2">Copia pronta: {Math.ceil(photoFile.size / 1024)} KB. Questa è l’immagine che verrà salvata.</p>}
                {removePhoto && !previewUrl && (
                  <p className="text-xs text-rose-600 mt-1">
                    La foto attuale verrà rimossa al salvataggio.
                  </p>
                )}
              </div>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="checkbox" checked={dog.vaccinated || false} onChange={(e) => onChange({ ...dog, vaccinated: e.target.checked })} /> Vaccinato
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="checkbox" checked={dog.aggressive || false} onChange={(e) => onChange({ ...dog, aggressive: e.target.checked })} /> Può essere reattivo con altri cani
          </label>
          <div>
            <label htmlFor="dog-medical-notes" className="text-sm font-semibold text-stone-700">Note sulla salute</label>
            <textarea id="dog-medical-notes"
              value={dog.medical_notes || ''}
              onChange={(e) => onChange({ ...dog, medical_notes: e.target.value })}
              rows={3}
              className="w-full mt-1 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </fieldset>
        {saveError && <p role="alert" className="pc-owner-form-error">{saveError}</p>}
        <div className="flex gap-3 mt-6">
          <button type="button" disabled={saving} onClick={onClose} className="pc-owner-secondary flex-1">Annulla</button>
          <button
            type="submit"
            disabled={saving || photoPreparing}
            className="pc-owner-primary flex-1 disabled:opacity-60"
          >
            {saving ? 'Salvataggio…' : 'Salva'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function Input({ label, name, value, onChange, type = 'text', required = false }: { required?: boolean; label: string; name?: string; value: string; onChange: (v: string) => void; type?: string }) {
  const id=useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-stone-700">{label}</label>
      <input
        id={id} name={name} type={type} required={required} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 px-3 py-2 border border-stone-300 rounded-lg text-sm focus:border-emerald-500 focus:outline-none"
      />
    </div>
  );
}
