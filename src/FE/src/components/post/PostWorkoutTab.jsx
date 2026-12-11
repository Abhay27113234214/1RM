import { Fragment } from 'react';
import {
  EX_COLORS,
  TYPE_LABEL,
  estOneRm,
  fmtPostDuration,
  fmtSetParts,
  setKg,
} from '../../utils/postHelpers';

export default function PostWorkoutTab({ workout, exList }) {
  let calculatedVol = 0;
  let setCount = 0;
  exList.forEach((ex) => {
    setCount += ex.sets.length;
    ex.sets.forEach((s) => {
      calculatedVol += setKg(s);
    });
  });

  const hasStoredVolume =
    workout.total_volume !== undefined &&
    workout.total_volume !== null &&
    workout.total_volume !== '';
  const statVol = hasStoredVolume
    ? Number(workout.total_volume).toLocaleString('en-US')
    : Math.round(calculatedVol).toLocaleString('en-US');

  const statTime = fmtPostDuration(workout.total_time);

  const volumeBars = exList
    .map((ex, i) => {
      let v = 0;
      ex.sets.forEach((s) => {
        v += setKg(s);
      });
      return {
        key: ex.key,
        name: ex.name,
        v,
        c: EX_COLORS[i % EX_COLORS.length],
      };
    })
    .filter((x) => x.v > 0)
    .sort((a, b) => b.v - a.v);

  const maxBarVol = volumeBars.length > 0 ? volumeBars[0].v : 1;

  const estimatedMaxes = exList
    .filter((ex) => ex.type === 'weight_and_reps')
    .map((ex) => ({ key: ex.key, name: ex.name, est: estOneRm(ex.sets) }))
    .filter((x) => x.est !== null)
    .sort((a, b) => b.est - a.est);

  return (
    <section className="tab-panel swap" id="panel-workout">
      <div className="wrap narrow">
        {/* totals strip */}
        <div className="panel-flat reveal">
          <div className="wk-stats">
            <div>
              <div className="hv">
                <span id="statVolume">{statVol}</span>
                <span className="u" id="statVolumeUnit">
                  {' '}
                  kg
                </span>
              </div>
              <div className="hl">total volume</div>
            </div>
            <div>
              <div className="hv" id="statTime">
                {statTime}
              </div>
              <div className="hl">total time</div>
            </div>
            <div>
              <div className="hv" id="statEx">
                {exList.length}
              </div>
              <div className="hl">exercises</div>
            </div>
            <div>
              <div className="hv" id="statSets">
                {setCount}
              </div>
              <div className="hl">working sets</div>
            </div>
          </div>
        </div>

        {/* exercises + data breakdown */}
        <div className="wk-split">
          <div className="ex-list" id="exList">
            {exList.map((ex, i) => {
              const sets = ex.sets || [];
              const color = EX_COLORS[i % EX_COLORS.length];
              const typeLbl = TYPE_LABEL[ex.type] || ex.type || 'sets';
              const est = ex.type === 'weight_and_reps' ? estOneRm(sets) : null;

              return (
                <div
                  key={ex.key}
                  className="ex-block"
                  style={{ '--c': color, '--ad': `${i * 70}ms` }}
                >
                  <div className="ex-head">
                    <span className="nm">{ex.name}</span>
                    {est !== null && (
                      <span className="est-badge">≈ {est} kg 1RM</span>
                    )}
                    <span className="ex-type">
                      {typeLbl} · {sets.length}{' '}
                      {sets.length === 1 ? 'set' : 'sets'}
                    </span>
                  </div>

                  {sets.length > 0 && (
                    <div className="set-list">
                      {sets.map((set, sIdx) => {
                        const tokens = fmtSetParts(set, ex.type);
                        return (
                          <div key={sIdx} className="set-row">
                            <span className="set-no">
                              Set <b>{String(sIdx + 1).padStart(2, '0')}</b>
                            </span>
                            <span className="set-val">
                              {tokens.map((tok, tIdx) => (
                                <Fragment key={tIdx}>
                                  {tok.dim ? (
                                    <span className="dim">{tok.value}</span>
                                  ) : (
                                    tok.value
                                  )}
                                </Fragment>
                              ))}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {Boolean(ex.notes) && (
                    <div className="ex-note">
                      <b>✱ note</b>“{ex.notes}”
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <aside className="wk-side">
            <div className="panel-flat reveal">
              <div className="r-h">Where the volume went</div>
              <div id="volBars">
                {volumeBars.length > 0 ? (
                  volumeBars.map((bar, i) => (
                    <div
                      key={bar.key}
                      className="vb"
                      style={{ '--c': bar.c }}
                    >
                      <div className="vb-top">
                        <span className="vb-n">{bar.name}</span>
                        <span className="vb-v">
                          {Math.round(bar.v).toLocaleString('en-US')} kg
                        </span>
                      </div>
                      <div className="vb-track">
                        <i
                          style={{
                            width: `${Math.max(8, Math.round((bar.v / maxBarVol) * 100))}%`,
                            '--ad': `${i * 90}ms`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="side-note" style={{ marginTop: 0 }}>
                    No loaded kilos in this one — pure bodyweight &amp; engine work.
                  </div>
                )}
              </div>
              <div className="side-note">
                Share of lifted kilograms per exercise. Bodyweight &amp; cardio work is
                counted in sets, not kilos.
              </div>
            </div>

            <div className="panel-flat reveal">
              <div className="r-h">Estimated maxes</div>
              <div id="estList">
                {estimatedMaxes.length > 0 ? (
                  estimatedMaxes.map((item) => (
                    <div key={item.key} className="em-row">
                      <span className="w">{item.name}</span>
                      <span className="v">{item.est} kg</span>
                    </div>
                  ))
                ) : (
                  <div className="side-note" style={{ marginTop: 0 }}>
                    No loaded sets — nothing to estimate yet.
                  </div>
                )}
              </div>
              <div className="side-note">
                Epley estimate from your heaviest working set — the number the app is
                named after.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
