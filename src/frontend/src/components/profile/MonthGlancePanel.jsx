import { Fragment, useMemo } from 'react';
import {
  fmtInt,
  intensityFor,
  tooltipFor,
} from '../../utils/profileHelpers';
import { localDateKey } from '../../utils/workoutFormatters';

const DOW_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function MonthGlancePanel({ stats }) {
  const { monthTitle, weeks } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const gridStart = new Date(firstDay);
    gridStart.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));

    const gridEnd = new Date(lastDay);
    gridEnd.setDate(lastDay.getDate() + (6 - ((lastDay.getDay() + 6) % 7)));

    const rows = [];
    for (
      let rowStart = new Date(gridStart);
      rowStart <= gridEnd;
      rowStart.setDate(rowStart.getDate() + 7)
    ) {
      const weekLabel = rowStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const cells = [];

      for (let d = 0; d < 7; d += 1) {
        const date = new Date(rowStart);
        date.setDate(rowStart.getDate() + d);
        const dstr = date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });
        const inMonth = date >= firstDay && date <= lastDay;
        const key = localDateKey(date);

        if (!inMonth) {
          cells.push({
            key,
            className: 'm-cell future',
            tip: `${dstr}${date < firstDay ? ' · last month' : ' · next month'}`,
          });
        } else if (date > today) {
          cells.push({
            key,
            className: 'm-cell future',
            tip: `${dstr} · coming up`,
          });
        } else {
          const entry = stats.byDay[key];
          const level = intensityFor(entry);
          const isToday = date.getTime() === today.getTime();
          cells.push({
            key,
            className: `m-cell l${level}${isToday ? ' today' : ''}`,
            tip: tooltipFor(entry, dstr),
          });
        }
      }

      rows.push({
        weekKey: localDateKey(rowStart),
        weekLabel,
        cells,
      });
    }

    return {
      monthTitle: `consistency · ${firstDay.toLocaleDateString('en-US', {
        month: 'long',
      })}`,
      weeks: rows,
    };
  }, [stats.byDay]);

  const maxWeekVol = Math.max(...stats.lastFourWeeks, 1);

  return (
    <section className="wrap month-section">
      <div className="panel-flat month-panel reveal" id="monthPanel">
        <div className="month-head">
          <div className="r-h">{monthTitle}</div>
          <div className="heat-legend">
            <span>Less</span>
            <i className="l0" />
            <i className="l1" />
            <i className="l2" />
            <i className="l3" />
            <i className="l4" />
            <span>More</span>
          </div>
        </div>

        <p className="month-sub">
          Four weeks of showing up. Darker means more work — empty means rest, which is
          part of the plan too. Dashed squares are still to come.
        </p>

        <div className="month" id="monthGrid">
          <span className="m-corner">wk</span>
          {DOW_LETTERS.map((letter, idx) => (
            <span key={idx} className="m-dow">
              {letter}
            </span>
          ))}

          {weeks.map((row) => (
            <Fragment key={row.weekKey}>
              <span className="m-lbl">{row.weekLabel}</span>
              {row.cells.map((cell) => (
                <div key={cell.key} className={cell.className} data-tip={cell.tip} />
              ))}
            </Fragment>
          ))}
        </div>

        <div className="month-note">✱ hover a square to relive it</div>

        <div className="hs-row">
          <div>
            <div className="hv">{stats.longestStreak}</div>
            <div className="hl">longest streak · days</div>
          </div>
          <div>
            <div className="hv">{stats.bestWeek}</div>
            <div className="hl">best week · sessions</div>
          </div>
          <div>
            <div className="hv">{fmtInt(stats.totalVolume)}</div>
            <div className="hl">total volume · kg</div>
          </div>
          <div>
            <div className="hv">{stats.activeDaysCount}</div>
            <div className="hl">active days</div>
          </div>

          <div className="hs hs-bars">
            <div className="tbar-row" aria-hidden="true">
              {stats.lastFourWeeks.map((vol, i) => (
                <i
                  key={i}
                  className="tbar"
                  style={{
                    height: `${Math.max(8, Math.round((vol / maxWeekVol) * 100))}%`,
                    '--td': `${i * 0.12}s`,
                  }}
                />
              ))}
            </div>
            <div className="hl">volume · last 4 wk</div>
          </div>
        </div>
      </div>
    </section>
  );
}
