import { CAMPUSES, UNIVERSITY } from '../content/history'
import Timeline from './Timeline'

export default function University() {
  return (
    <section id="universidad" className="university" aria-labelledby="universidad-titulo">
      <div className="university-inner">
        <div className="university-intro">
          <h2 id="universidad-titulo">La universidad detrás de la wiki</h2>
          <p>
            HnWiki la escriben estudiantes de Ceutec, el Centro Universitario Tecnológico que nació de la
            Universidad Tecnológica Centroamericana (UNITEC).
          </p>
        </div>
        <div>
          <h3>Dónde está</h3>
          <dl className="campuses">
            {CAMPUSES.map(({ city, names }) => <div key={city}><dt>{city}</dt><dd>{names}</dd></div>)}
          </dl>
        </div>
        <Timeline items={UNIVERSITY} />
      </div>
    </section>
  )
}
