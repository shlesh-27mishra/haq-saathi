import { useRef, useState } from 'react'
import { checkEligibility } from './eligibility'
import './App.css'

const schemes = [
  { name: 'PM-KISAN', occupation: 'Farmer', description: 'Income support for eligible landholding farmer families.', documents: 'Land records, Aadhaar, bank account details', link: 'https://pmkisan.gov.in/' },
  { name: 'PM Fasal Bima Yojana', occupation: 'Farmer', description: 'Crop insurance against covered agricultural losses.', documents: 'Land or cultivation records, bank details, crop information', link: 'https://pmfby.gov.in/' },
  { name: 'National Scholarship Portal', occupation: 'Student', description: 'Explore government scholarship opportunities.', documents: 'Academic records, income certificate, identity documents', link: 'https://scholarships.gov.in/' },
  { name: 'PM Vishwakarma', occupation: 'Artisan', description: 'Support for eligible traditional artisans and craftspeople.', documents: 'Aadhaar, bank details, occupation information', link: 'https://pmvishwakarma.gov.in/' },
  { name: 'MGNREGA', occupation: 'Daily wage worker', description: 'Wage employment for eligible rural households.', documents: 'Household details, residence information, job card if available', link: 'https://nrega.nic.in/' }
]
const occupations = ['Farmer', 'Student', 'Artisan', 'Daily wage worker', 'Unemployed', 'Retired', 'Other']
const incomes = ['Below ₹1 lakh', '₹1–2.5 lakh', '₹2.5–5 lakh', 'Above ₹5 lakh']
const API = 'https://haq-saathi-pbo7.onrender.com/api'
async function request(path, body, isForm = false) {
  const response = await fetch(API + path, {
    method: 'POST',
    ...(isForm ? { body } : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Request failed.')
  return data
}

function App() {
  const [profile, setProfile] = useState({ age: '', occupation: '', income: '', state: 'Maharashtra', language: 'Marathi' })
  const [results, setResults] = useState([])
  const [searched, setSearched] = useState(false)
  const [explanations, setExplanations] = useState({})
  const [audios, setAudios] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [recording, setRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [suggestion, setSuggestion] = useState(null)
  const [consent, setConsent] = useState(false)
  const recorderRef = useRef(null)
  const timerRef = useRef(null)
  const locked = recording || Boolean(busy)
  const keyFor = scheme => scheme.name + '-' + profile.language

  function resetResults() {
    setSearched(false)
    setExplanations({})
    setAudios({})
    setError('')
  }
  function updateProfile(e) {
    const { name, value } = e.target
    setProfile(old => ({ ...old, [name]: value }))
    resetResults()
  }
  function findSchemes(e) {
    e.preventDefault()
    setResults(checkEligibility(profile, schemes))
    setExplanations({})
    setAudios({})
    setError('')
    setSearched(true)
  }
  async function explainScheme(scheme) {
    setBusy('explain-' + scheme.name)
    setError('')
    try {
      const data = await request('/explain', { scheme, language: profile.language })
      const key = keyFor(scheme)
      setExplanations(old => ({ ...old, [key]: data.explanation }))
      setAudios(old => ({ ...old, [key]: null }))
    } catch (err) {
      setError(err.message)
    } finally { setBusy('') }
  }
  async function listen(scheme) {
    const key = keyFor(scheme)
    setBusy('speak-' + scheme.name)
    setError('')
    try {
      const data = await request('/speak', { text: explanations[key], language: profile.language })
      setAudios(old => ({ ...old, [key]: data.audios }))
    } catch (err) { setError(err.message) }
    finally { setBusy('') }
  }
  function stopRecording() {
    clearTimeout(timerRef.current)
    const recorder = recorderRef.current
    if (recorder?.state === 'recording') recorder.stop()
  }
  async function startRecording() {
    setError('')
    setTranscript('')
    setSuggestion(null)
    setBusy('microphone')
    let stream
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('Microphone recording is unavailable. Open the localhost page in Chrome or Edge.')
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t))
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
      recorderRef.current = recorder
      const chunks = []
      let failed = false
      recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data) }
      recorder.onerror = () => {
        failed = true
        clearTimeout(timerRef.current)
        stream.getTracks().forEach(track => track.stop())
        setError('Recording failed. Please try again.')
        setRecording(false)
        setBusy('')
      }
      recorder.onstop = async () => {
        clearTimeout(timerRef.current)
        stream.getTracks().forEach(track => track.stop())
        recorderRef.current = null
        setRecording(false)
        if (failed) return
        setBusy('transcribe')
        try {
          const type = recorder.mimeType || chunks[0]?.type || 'audio/webm'
          const blob = new Blob(chunks, { type })
          if (!blob.size) throw new Error('No recording captured.')
          const form = new FormData()
          form.append('audio', blob, 'recording')
          form.append('language', profile.language)
          const data = await request('/transcribe', form, true)
          setTranscript(data.transcript)
          setSuggestion(data.suggestedProfile)
        } catch (err) { setError(err.message) }
        finally { setBusy('') }
      }
      recorder.start()
      setRecording(true)
      setBusy('')
      timerRef.current = setTimeout(stopRecording, 25000)
    } catch (err) {
      stream?.getTracks().forEach(track => track.stop())
      setError(err.message)
      setBusy('')
    }
  }
  function applySuggestion() {
    setProfile(old => ({ ...old, ...suggestion }))
    setSuggestion(null)
    resetResults()
  }

  return (
    <div className="app">
      <header><div><h1>🤝 Haq Saathi</h1><p>Your rights. Your language.</p></div><span>🇮🇳 Made for India</span></header>
      <main>
        <section className="hero"><h2>आपका हक़, आपकी भाषा में</h2><p>Discover relevant government benefits and understand how to access them.</p></section>

        <section className="panel">
          <h2>Tell us about yourself</h2>
          <p>Choose your language, then speak or fill in the form manually.</p>
          <label>Preferred language
            <select name="language" value={profile.language} onChange={updateProfile} disabled={locked}>
              <option>Marathi</option><option>Hindi</option><option>English</option>
            </select>
          </label>
          <div className="voice-panel">
            <h3>🎙️ Fill your profile by voice</h3>
            <p>Say your age, occupation and approximate annual family income in your chosen language. Recording stops after 25 seconds.</p>
            <label className="consent"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} disabled={locked}/> I agree to send my recording and transcript to Sarvam AI. I won't share Aadhaar numbers, bank details or other sensitive identifiers.</label>
            <div className="actions">
              {recording ? <button type="button" className="record-stop" onClick={stopRecording}>■ Stop recording</button> :
                <button type="button" onClick={startRecording} disabled={!consent || locked}>🎙️ Start recording</button>}
              {busy === 'microphone' && <span>Waiting for microphone permission…</span>}
              {busy === 'transcribe' && <span>Transcribing and reading profile…</span>}
              {recording && <span className="recording" role="status">● Recording</span>}
            </div>
            {transcript && <div className="transcript">
              <h4>What we heard</h4><p>{transcript}</p>
              {suggestion && Object.keys(suggestion).length > 0 ?
                <><h4>Suggested profile — check before using</h4><ul>{Object.entries(suggestion).map(([field,value]) => <li key={field}>{field}: {value}</li>)}</ul><button type="button" onClick={applySuggestion} disabled={locked}>Use these details</button></>
                : <p>Review the transcript and fill in or correct your details manually below.</p>}
            </div>}
          </div>
          <form onSubmit={findSchemes}>
            <label>State<select name="state" value={profile.state} onChange={updateProfile} disabled={locked}><option>Maharashtra</option></select></label>
            <label>Age<input name="age" type="number" min="1" max="120" value={profile.age} onChange={updateProfile} disabled={locked} required placeholder="Enter age"/></label>
            <label>Occupation<select name="occupation" value={profile.occupation} onChange={updateProfile} disabled={locked} required><option value="">Select occupation</option>{occupations.map(item => <option key={item}>{item}</option>)}</select></label>
            <label>Annual family income<select name="income" value={profile.income} onChange={updateProfile} disabled={locked} required><option value="">Select income range</option>{incomes.map(item => <option key={item}>{item}</option>)}</select></label>
            <button type="submit" className="primary" disabled={locked}>🔍 Discover My Benefits</button>
          </form>
        </section>
        {error && <p className="error" role="alert">⚠ {error}</p>}
        {searched && <section className="results">
          <h2>Schemes to Explore ({results.length})</h2>
          <p className="notice">Preliminary screening only. Official eligibility verification is required.</p>
          {!results.length && <div className="panel"><p>No matching schemes in our small database. You may qualify for others.</p><a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer">Explore more schemes ↗</a></div>}
          {results.map(scheme => {
            const key = keyFor(scheme)
            return <article className="scheme" key={scheme.name}>
              <span className="match">{scheme.status === 'Potentially Eligible' ? 'Potential Match' : scheme.status}</span>
              <h3>{scheme.name}</h3><p>{scheme.description}</p>
              <h4>Why this scheme?</h4><p>{scheme.reason}</p>
              <h4>Eligibility requirements to verify</h4><ul className="requirements">{scheme.questions.map(question => <li key={question}>{question}</li>)}</ul>
              <h4>📋 Documents to check</h4><p>{scheme.documents}</p>
              <a href={scheme.link} target="_blank" rel="noopener noreferrer">Visit Official Website ↗</a>
              <div className="actions">
                <button type="button" disabled={locked} onClick={() => explainScheme(scheme)}>{busy === 'explain-' + scheme.name ? 'Generating…' : '✨ Explain in ' + profile.language}</button>
                {explanations[key] && <button type="button" disabled={locked} onClick={() => listen(scheme)}>{busy === 'speak-' + scheme.name ? 'Preparing audio…' : '🔊 Listen to explanation'}</button>}
              </div>
              {explanations[key] && <div className="ai-response" aria-live="polite"><h4>Haq Saathi AI explanation</h4><p>{explanations[key]}</p><small>AI-generated guidance. Verify eligibility with official sources.</small></div>}
              {audios[key]?.map((audio, index) => <div key={index} className="audio-panel"><label>Audio {audios[key].length > 1 ? 'part ' + (index + 1) : 'explanation'}<audio controls src={'data:audio/mpeg;base64,' + audio}/></label></div>)}
            </article>
          })}
        </section>}
      </main>
      <footer><p>Haq Saathi · Independent welfare assistance prototype</p><p>Not an official government website. Preliminary guidance only.</p><a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener noreferrer">Explore official schemes</a></footer>
    </div>
  )
}
export default App
