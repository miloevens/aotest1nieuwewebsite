import { FormEvent, MouseEvent, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  ChevronRight,
  Facebook,
  Home,
  Menu,
  Paintbrush,
  Sparkles,
  X,
} from 'lucide-react';

const facebookUrl = 'https://www.facebook.com/share/14yU3UxoiZw/?mibextid=wwXIfr';
const logoUrl = '/aodecorlogo-removebg-preview.png';
const formSubmitEndpoint = 'https://formsubmit.co/ajax/milo.evens13@hotmail.com';

type FormSubmitResponse = {
  success?: boolean | string;
  message?: string;
};

type QuoteRequest = {
  id: string;
  name: string;
  email: string;
  message: string;
  street_address: string | null;
  referral_source: string | null;
  interests: string[];
  request_type: string | null;
  notes: string | null;
  created_at: string;
};

const projects = [
  { title: 'Zachte kalkstructuur', type: 'Kaleiwerken', tone: 'sand', label: '01' },
  { title: 'Licht dat blijft', type: 'Schilderwerken', tone: 'cream', label: '02' },
  { title: 'Karakter in de gevel', type: 'Kaleiwerken', tone: 'clay', label: '03' },
  { title: 'Een nieuw thuisgevoel', type: 'Schilderwerken', tone: 'ink', label: '04' },
  { title: 'Grafisch accent', type: 'Behang & decoratie', tone: 'clay', label: '05' },
  { title: 'Textuur die spreekt', type: 'Behang & decoratie', tone: 'cream', label: '06' },
];

const services = [
  { number: '01', title: 'Schilderwerken', copy: 'Binnenmuren, plafonds en houtwerk met een strak eindresultaat en een kleur die klopt.', icon: Paintbrush },
  { number: '02', title: 'Kaleiwerken', copy: 'Een levendige, ambachtelijke gevelafwerking die elk huis een eigen karakter geeft.', icon: Home },
  { number: '03', title: 'Kleuradvies', copy: 'We zoeken samen naar tinten die passen bij het licht, de ruimte en het verhaal van je woning.', icon: Sparkles },
  { number: '04', title: 'Behang & decoratie', copy: 'Behangtechnieken, behangdecoratie en speciale decoratietechnieken voor ruimtes met extra karakter.', icon: Sparkles },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Alles');
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [brushPosition, setBrushPosition] = useState({ x: 64, y: 36 });

  const filteredProjects = activeFilter === 'Alles'
    ? projects
    : projects.filter((project) => project.type === activeFilter);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError('');
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') ?? '');
    const email = String(formData.get('email') ?? '');
    const streetAddress = String(formData.get('streetAddress') ?? '');
    const referralSource = String(formData.get('referralSource') ?? '');
    const interests = formData.getAll('interests').map(String);
    const requestType = String(formData.get('requestType') ?? '');
    const notes = String(formData.get('notes') ?? '');

    if (interests.length === 0) {
      setSubmitError('Kies minstens één dienst.');
      return;
    }

    formData.set('_subject', 'Nieuw bericht via de website');

    try {
      const formSubmitResponse = await fetch(formSubmitEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      const formSubmitResult = await formSubmitResponse.json() as FormSubmitResponse;

      if (!formSubmitResponse.ok || String(formSubmitResult.success) === 'false') {
        throw new Error(formSubmitResult.message || 'FormSubmit request failed');
      }

      const { error } = await supabase.from('quote_requests').insert({
        name,
        email,
        street_address: streetAddress,
        referral_source: referralSource,
        interests,
        request_type: requestType,
        notes,
        message: notes || `${requestType}: ${interests.join(', ')}`,
      });

      if (error) {
        console.error('quote request archive failed', error);
      }

      form.reset();
      setSubmitted(true);
    } catch (error) {
      console.error('quote request submission failed', error);
      setSubmitError('We konden je aanvraag niet versturen. Probeer het opnieuw.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAdminError('');
    setLoadingQuotes(true);
    const { data, error } = await supabase.rpc('list_quote_requests', { p_password: adminPassword });
    setLoadingQuotes(false);

    if (error || !Array.isArray(data)) {
      setAdminError('Dat wachtwoord klopt niet.');
      return;
    }

    setQuotes(data as QuoteRequest[]);
    setShowAdminLogin(false);
    setShowInbox(true);
    setAdminPassword('');
  };

  const moveBrush = (event: MouseEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setBrushPosition({
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100,
    });
  };

  return (
    <main className="site-shell">
      <nav className="nav-wrap">
        <a className="mini-brand" href="#top" aria-label="A&O Decor home" />
        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <a href="#diensten" onClick={() => setMenuOpen(false)}>Diensten</a>
          <a href="#werk" onClick={() => setMenuOpen(false)}>Ons werk</a>
          <a href="#werkwijze" onClick={() => setMenuOpen(false)}>Werkwijze</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </div>
        <button className="menu-button" aria-label="Menu openen" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <section id="top" className="hero-section" onMouseMove={moveBrush}>
        <div className="hero-paint" style={{ left: `${brushPosition.x}%`, top: `${brushPosition.y}%` }} />
        <div className="hero-copy">
          <p className="eyebrow">Schilder & kaleiwerken</p>
          <h1>Ruimte krijgt<br /><em>karakter.</em></h1>
          <p className="hero-intro">A&O Decor brengt kleur, textuur en aandacht samen. Voor interieurs die rustig aanvoelen en gevels die mogen spreken.</p>
          <div className="hero-actions">
            <a className="button button-orange" href="#contact">Start je project <ArrowDownRight size={18} /></a>
            <a className="text-link" href="#werk">Ontdek ons werk <ChevronRight size={16} /></a>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-number"><img src="/aodecorlogo-removebg-preview.png" alt="A&O Decor" /></div>
          <div className="paint-chip chip-one" /><div className="paint-chip chip-two" /><div className="paint-chip chip-three" />
        </div>
        <div className="hero-foot"><span>Scroll om te ontdekken</span><ArrowDownRight size={16} /></div>
      </section>

      <section className="statement-section">
        <div className="section-kicker">01 · A&O DECOR</div>
        <div className="statement-content">
          <h2><span style={{ fontWeight: 700 }}>Niet zomaar een laag verf</span><br /><span style={{ fontWeight: 700, color: '#f28b24' }}>Maar een gevoel.</span></h2>
          <div>
            <p>Een kleur verandert meer dan een muur. Ze verandert hoe je thuiskomt, hoe licht door een ruimte valt, hoe een gevel deel wordt van zijn omgeving.</p>
            <p className="muted-copy">Van eerste idee tot laatste penseelstreek: we werken persoonlijk, precies en met liefde voor het vak.</p>
          </div>
        </div>
      </section>

      <section id="diensten" className="services-section">
        <div className="section-heading">
          <div><div className="section-kicker">02 · WAT WE DOEN</div><h2><span style={{ fontWeight: 700 }}>Vakwerk dat</span><br /><i><span style={{ fontWeight: 700 }}>blijft hangen.</span></i></h2></div>
          <p>Voor mensen die niet zomaar een schilder zoeken, maar iemand die ziet wat een ruimte nodig heeft.</p>
        </div>
        <div className="services-grid">
          {services.map(({ number, title, copy, icon: Icon }) => (
            <article className="service-card" key={number}>
              <div className="service-top"><span>{number}</span><Icon size={27} strokeWidth={1.4} /></div>
              <h3><span style={{ fontWeight: 700 }}>{title}</span></h3><p>{copy}</p><a href="#contact">Meer over deze dienst <ArrowRight size={15} /></a>
            </article>
          ))}
        </div>
      </section>

      <section id="werk" className="work-section">
        <div className="work-heading"><div><div className="section-kicker">03 · SELECTIE</div><h2><span style={{ fontWeight: 700 }}>Gemaakt met</span><br /><i><span style={{ fontWeight: 700 }}>goesting.</span></i></h2></div><p>Een kleine blik op wat we graag doen. Elk project met zijn eigen ritme, kleur en karakter.</p></div>
        <div className="filter-row">{['Alles', 'Schilderwerken', 'Kaleiwerken', 'Behang & decoratie'].map((filter) => <button key={filter} className={activeFilter === filter ? 'active' : ''} onClick={() => setActiveFilter(filter)}>{filter}</button>)}</div>
        <div className="project-grid">
          {filteredProjects.map((project) => <article className={`project-card ${project.tone}`} key={project.title}>
            <div className="project-text"><span>{project.label}</span><small>{project.type}</small><h3>{project.title}</h3></div>
            <div className="project-visual"><div className="visual-shape" /><div className="visual-line" /></div>
          </article>)}
        </div>
      </section>

      <section id="werkwijze" className="process-section">
        <div className="process-content"><div className="section-kicker">04 · ZO WERKEN WE</div><h2><span style={{ fontWeight: 700 }}>Persoonlijk.</span><br /><i><span style={{ fontWeight: 700 }}>Van begin tot eind.</span></i></h2><div className="process-list"><div><b><span style={{ fontWeight: 700 }}>01</span></b><span>Luisteren</span><p>We starten met jouw ruimte, wensen en plannen.</p></div><div><b><span style={{ fontWeight: 700 }}>02</span></b><span>Creëren</span><p>We vertalen ideeën naar een helder kleur- en materiaalplan.</p></div><div><b><span style={{ fontWeight: 700 }}>03</span></b><span>Realiseren</span><p>We werken proper, zorgvuldig en met oog voor de details.</p></div></div></div>
        <figure className="process-photo-frame"><img src="/32D7912B-8AFB-4A36-953C-86BCF62631F5.jpeg" alt="Moderne woning met tuin en zwembad" /><figcaption>Ruimte om in thuis te komen.</figcaption></figure>
      </section>

      <section id="contact" className="contact-section">
        <div className="contact-orbit" aria-hidden="true"><div className="orbit-ring" /></div>
        <div className="contact-copy"><div className="section-kicker">05 · CONTACT</div><h2>Klaar om je<br /><i>ruimte te voelen?</i></h2><p>Vertel ons waar je van droomt. We luisteren graag en komen met plezier eens kijken.</p><button className="button button-dark" onClick={() => { setShowForm(true); setSubmitted(false); setSubmitError(''); }}>Vraag een offerte <ArrowRight size={17} /></button></div>
        <div className="contact-details"><span>Of neem rechtstreeks contact op</span><span className="phone-number">+32 485 39 28 54</span><span className="contact-address">Kluitshofweg 11A</span><div className="social-links"><a href={facebookUrl} target="_blank" rel="noreferrer"><Facebook size={17} /> Facebook</a></div></div>
      </section>

      <footer><button className="footer-logo-button" aria-label="Offerte-inbox openen" onClick={() => { setShowAdminLogin(true); setAdminError(''); }}><img className="footer-logo" src={logoUrl} alt="A&O Decor" /></button><span style={{ fontWeight: 700 }}>Schilder & kaleiwerken · België</span><span>© {new Date().getFullYear()} A&O Decor</span></footer>

      {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><div className="quote-modal quote-form-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" aria-label="Sluiten" onClick={() => setShowForm(false)}><X size={20} /></button>{submitted ? <div className="success-state"><div className="success-icon"><Check /></div><h3>Bedankt voor je bericht.</h3><p>Je aanvraag is veilig opgeslagen. We nemen zo snel mogelijk contact met je op.</p><button className="button button-dark" onClick={() => setShowForm(false)}>Sluiten</button></div> : <><div className="section-kicker">JOUW PROJECT</div><h3>Vertel ons iets<br /><i>over je plannen.</i></h3><form onSubmit={handleSubmit}><input type="hidden" name="_subject" value="Nieuw bericht via de website" /><label>Naam<input required name="name" placeholder="Voor- en achternaam" /></label><label>E-mail<input required type="email" name="email" placeholder="jij@voorbeeld.be" /></label><label>Straat en huisnummer<input required name="streetAddress" placeholder="Bijvoorbeeld: Kerkstraat 12" /></label><label>Ik ben op deze website terecht gekomen door<select required name="referralSource" defaultValue=""><option value="" disabled>Kies een optie</option><option>Google</option><option>Facebook</option><option>Aanbeveling</option><option>Andere</option></select></label><fieldset><legend>Ik heb interesse in</legend><div className="choice-grid"><label className="choice"><input type="checkbox" name="interests" value="Schilderwerken binnen" /><span>Schilderwerken binnen</span></label><label className="choice"><input type="checkbox" name="interests" value="Schilderwerken buiten" /><span>Schilderwerken buiten</span></label><label className="choice"><input type="checkbox" name="interests" value="Kaleiwerken" /><span>Kaleiwerken</span></label></div></fieldset><fieldset><legend>Ik wil graag een</legend><div className="choice-grid choice-grid-small"><label className="choice"><input required type="radio" name="requestType" value="Offerte" /><span>Offerte</span></label><label className="choice"><input type="radio" name="requestType" value="Afspraak" /><span>Afspraak</span></label></div></fieldset><label>Moet je nog iets zeggen?<textarea name="notes" rows={3} placeholder="Een korte omschrijving van je project..." /></label>{submitError && <p className="form-error">{submitError}</p>}<button className="button button-orange" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Versturen...' : 'Verstuur aanvraag'} <ArrowRight size={17} /></button></form></>}</div></div>}

      {showAdminLogin && <div className="modal-backdrop" onClick={() => setShowAdminLogin(false)}><div className="quote-modal admin-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" aria-label="Sluiten" onClick={() => setShowAdminLogin(false)}><X size={20} /></button><div className="section-kicker">A&O DECOR</div><h3>Offertes<br /><i>bekijken.</i></h3><form onSubmit={handleAdminLogin}><label>Wachtwoord<input required autoFocus type="password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} placeholder="Voer wachtwoord in" /></label>{adminError && <p className="form-error">{adminError}</p>}<button className="button button-dark" type="submit">Open inbox <ArrowRight size={17} /></button></form></div></div>}

      {showInbox && <div className="modal-backdrop" onClick={() => setShowInbox(false)}><div className="quote-modal inbox-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" aria-label="Sluiten" onClick={() => setShowInbox(false)}><X size={20} /></button><div className="section-kicker">A&O DECOR · INBOX</div><h3>Offerte-<br /><i>aanvragen.</i></h3>{loadingQuotes ? <p className="inbox-empty">Aanvragen laden...</p> : quotes.length === 0 ? <p className="inbox-empty">Er zijn nog geen offerte-aanvragen.</p> : <div className="quote-list">{quotes.map((quote) => <article className="quote-item" key={quote.id}><div className="quote-item-head"><strong>{quote.name}</strong><time>{new Intl.DateTimeFormat('nl-BE', { dateStyle: 'medium' }).format(new Date(quote.created_at))}</time></div><a href={`mailto:${quote.email}`}>{quote.email}</a>{quote.street_address && <p className="quote-detail"><strong>Adres</strong>{quote.street_address}</p>}{quote.referral_source && <p className="quote-detail"><strong>Via</strong>{quote.referral_source}</p>}{quote.interests.length > 0 && <p className="quote-detail"><strong>Interesse</strong>{quote.interests.join(', ')}</p>}{quote.request_type && <p className="quote-detail"><strong>Gewenst</strong>{quote.request_type}</p>}{quote.notes && <p className="quote-detail"><strong>Opmerking</strong>{quote.notes}</p>}</article>)}</div>}</div></div>}
    </main>
  );
}

export default App;
