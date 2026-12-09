import { useRef, useState } from 'react'
import {
  Database,
  Download,
  HardDrive,
  Info,
  RefreshCcw,
  Smartphone,
  Upload,
} from 'lucide-react'
import type { AppData } from '../types'
import { useStore } from '../store'
import { navigate } from '../lib/router'
import { downloadBackup, isAppData, normalizeData, storageSize } from '../data/storage'
import { formatNumber } from '../lib/dates'
import { ConfirmDialog } from '../components/Sheet'
import { PageHeader, Stepper } from '../components/ui'

export function SettingsScreen() {
  const { data, updateSettings, importData, resetData } = useStore()
  const fileRef = useRef<HTMLInputElement>(null)
  const [pendingImport, setPendingImport] = useState<AppData | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setNotice('')
    try {
      const text = await file.text()
      const parsed: unknown = JSON.parse(text)
      if (!isAppData(parsed)) {
        setError('El archivo no parece un backup válido de Gym Log.')
        return
      }
      setPendingImport(normalizeData(parsed))
    } catch {
      setError('No se pudo leer el archivo. Elegí un JSON exportado desde esta app.')
    }
  }

  return (
    <div className="screen settings-screen">
      <PageHeader
        eyebrow="Configuración"
        title="Ajustes"
        subtitle="Todo se guarda en tu dispositivo"
        onBack={() => navigate('inicio')}
      />

      <section className="card settings-section">
        <div className="settings-section-head">
          <h2>Perfil</h2>
          <span className="settings-icon">
            <Smartphone size={17} />
          </span>
        </div>
        <label className="field">
          <span className="field-label">Tu nombre (opcional)</span>
          <input
            type="text"
            value={data.settings.userName}
            placeholder="Cómo querés que te salude"
            onChange={(event) => updateSettings({ userName: event.target.value })}
          />
        </label>
      </section>

      <section className="card settings-section">
        <div className="settings-section-head">
          <h2>Preferencias</h2>
          <span className="settings-icon">
            <RefreshCcw size={17} />
          </span>
        </div>
        <p className="settings-intro">
          Se usan al crear ejercicios nuevos y para calcular las sugerencias de progresión.
        </p>
        <div className="settings-steppers">
          <Stepper
            label="Descanso por defecto"
            value={data.settings.defaultRest}
            min={0}
            max={600}
            step={15}
            suffix="s"
            onChange={(defaultRest) => updateSettings({ defaultRest })}
          />
          <Stepper
            label="Subida de peso"
            value={data.settings.weightIncrement}
            min={0}
            max={20}
            step={0.5}
            suffix="kg"
            onChange={(weightIncrement) => updateSettings({ weightIncrement })}
          />
          <Stepper
            label="Subida de tiempo"
            value={data.settings.timeIncrement}
            min={0}
            max={60}
            step={1}
            suffix="s"
            onChange={(timeIncrement) => updateSettings({ timeIncrement })}
          />
        </div>
        <p className="settings-note">
          Con {formatNumber(data.settings.weightIncrement, 1)} kg de subida, si completás todas las
          series con las reps objetivo, la próxima sesión te va a sugerir ese aumento.
        </p>
      </section>

      <section className="card settings-section">
        <div className="settings-section-head">
          <h2>Cómo funciona</h2>
          <span className="settings-icon">
            <Info size={17} />
          </span>
        </div>
        <ul className="help-list">
          <li>
            <strong>Series precargadas:</strong> cada sesión arranca con el peso, reps o segundos de
            tu última vez.
          </li>
          <li>
            <strong>Un toque:</strong> al marcar una serie arranca el descanso automáticamente.
          </li>
          <li>
            <strong>Progresión:</strong> si completás todo el objetivo, aparece la sugerencia de
            subir peso o tiempo.
          </li>
          <li>
            <strong>Semana:</strong> el inicio muestra los días planificados y cuántas veces fuiste.
          </li>
        </ul>
      </section>

      <section className="card settings-section">
        <div className="settings-section-head">
          <h2>Datos</h2>
          <span className="settings-icon">
            <Database size={17} />
          </span>
        </div>
        <p className="settings-intro">
          Tus datos viven solo en este navegador. Exportá un backup de vez en cuando para no
          perderlos.
        </p>

        <div className="data-actions">
          <button className="btn btn-soft" onClick={() => downloadBackup(data)}>
            <Download size={17} /> Exportar backup
          </button>
          <button className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
            <Upload size={17} /> Importar backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => {
              void handleFile(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </div>

        <div className="storage-row">
          <HardDrive size={15} />
          <span>
            {data.sessions.length} {data.sessions.length === 1 ? 'sesión' : 'sesiones'} ·{' '}
            {storageSize(data)} usados
          </span>
        </div>

        {notice && <p className="settings-success">{notice}</p>}
        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-ghost btn-danger-text reset-btn" onClick={() => setConfirmReset(true)}>
          Restablecer todos los datos
        </button>
      </section>

      <section className="settings-about">
        <div className="logo-mark small">
          <Database size={15} />
        </div>
        <div>
          <strong>Gym Log v1.0</strong>
          <p>
            Funciona offline una vez cargada. Podés agregarla a la pantalla de inicio desde el menú
            del navegador.
          </p>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Importar backup"
        message="Se van a reemplazar todos los datos actuales por los del archivo. ¿Continuar?"
        confirmLabel="Importar"
        danger
        onCancel={() => setPendingImport(null)}
        onConfirm={() => {
          if (!pendingImport) return
          importData(pendingImport)
          setPendingImport(null)
          setNotice('Backup importado correctamente.')
          setError('')
        }}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Restablecer todos los datos"
        message="Se van a borrar tus rutinas, sesiones e historial y se van a cargar los datos de ejemplo. Esta acción no se puede deshacer."
        confirmLabel="Borrar todo"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetData()
          setConfirmReset(false)
          setNotice('Datos restablecidos. Se cargó la rutina de ejemplo.')
          setError('')
        }}
      />
    </div>
  )
}
