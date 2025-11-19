import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ChartPoint, LineStyle, Variation, VariationId } from '../../types/abTest';
import styles from './ConversionChart.module.css';

interface ConversionChartProps {
  data: ChartPoint[];
  variations: Variation[];
  selected: VariationId[];
  lineStyle?: LineStyle;
  chartRef?: React.RefObject<HTMLDivElement | null>;
}

interface TooltipProps {
  active?: boolean;
  payload?: {
    dataKey: string | number;
    value?: number | null;
    color: string;
    payload: ChartPoint;
  }[];
  getName: (id: VariationId) => string;
}

const formatPercent = (value?: number | null) =>
  typeof value === 'number' ? `${value.toFixed(2)}%` : '—';

const extractVariationId = (dataKey: string | number): VariationId =>
  typeof dataKey === 'string' ? (dataKey.split('.').pop() as VariationId) : String(dataKey);

const MetricTooltip = ({ active, payload, getName }: TooltipProps) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipHeader}>
        <span>{point.tooltipLabel}</span>
        {point.rangeLabel && <span className={styles.range}>{point.rangeLabel}</span>}
      </div>
      <div className={styles.tooltipBody}>
        {payload.map((entry) => {
          const variationId = extractVariationId(entry.dataKey);
          const variationMeta = point.meta[variationId];

          return (
            <div key={variationId} className={styles.tooltipRow}>
              <span className={styles.legend}>
                <span className={styles.dot} style={{ backgroundColor: entry.color }} />
                <span>{getName(variationId)}</span>
              </span>
              <div className={styles.metrics}>
                <span className={styles.metricValue}>{formatPercent(entry.value)}</span>
                {variationMeta && (
                  <span className={styles.metricMeta}>
                    {variationMeta.conversions ?? '—'} conv · {variationMeta.visits ?? '—'} visits
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ConversionChart = ({
  data,
  variations,
  selected,
  lineStyle = 'line',
  chartRef,
}: ConversionChartProps) => {
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const resolvedChartRef = chartRef ?? fallbackRef;
  const panStateRef = useRef({ lastX: 0, remainder: 0, lastXDelta: 0 });
  const variationLookup = useMemo(
    () =>
      variations.reduce<Record<VariationId, Variation>>((acc, variation) => {
        acc[variation.id] = variation;
        return acc;
      }, {}),
    [variations],
  );
  const totalPoints = data.length;

  useEffect(() => {
    setZoomDomain((prev) => {
      if (!prev || totalPoints === 0) {
        return totalPoints === 0 ? null : prev;
      }

      const maxIndex = totalPoints - 1;
      const clampedStart = Math.min(Math.max(prev[0], 0), maxIndex);
      const clampedEnd = Math.max(clampedStart, Math.min(prev[1], maxIndex));

      if (clampedStart === prev[0] && clampedEnd === prev[1]) {
        return prev;
      }

      if (clampedStart === 0 && clampedEnd === maxIndex) {
        return null;
      }

      return [clampedStart, clampedEnd];
    });
  }, [totalPoints]);

  const normalizedDomain = useMemo(() => {
    if (!zoomDomain || totalPoints === 0) {
      return null;
    }

    const maxIndex = totalPoints - 1;
    const clampedStart = Math.min(Math.max(zoomDomain[0], 0), maxIndex);
    const clampedEnd = Math.max(clampedStart, Math.min(zoomDomain[1], maxIndex));

    if (clampedStart === 0 && clampedEnd === maxIndex) {
      return null;
    }

    return [clampedStart, clampedEnd] as [number, number];
  }, [zoomDomain, totalPoints]);

  const displayData = useMemo(() => {
    if (!normalizedDomain) {
      return data;
    }

    const [start, end] = normalizedDomain;
    return data.slice(start, end + 1);
  }, [data, normalizedDomain]);

  const activeDomain =
    normalizedDomain ?? (totalPoints ? ([0, totalPoints - 1] as [number, number]) : null);
  const activeRange = activeDomain ? activeDomain[1] - activeDomain[0] + 1 : 0;
  const minVisiblePoints =
    totalPoints === 0 ? 0 : Math.min(totalPoints, Math.max(3, Math.ceil(totalPoints * 0.25)));
  const zoomStep = Math.max(1, Math.round(totalPoints * 0.1));
  const getName = (id: VariationId) => variationLookup[id]?.name ?? id;

  const handleResetZoom = () => {
    setZoomDomain(null);
  };

  const handleZoomIn = () => {
    if (!activeDomain || totalPoints === 0) {
      return;
    }

    const remaining = activeRange - minVisiblePoints;
    if (remaining <= 0) {
      return;
    }

    const shrink = Math.max(1, Math.min(Math.floor(zoomStep / 2), Math.floor(remaining / 2)));
    const nextStart = activeDomain[0] + shrink;
    const nextEnd = activeDomain[1] - shrink;

    if (nextStart >= nextEnd) {
      return;
    }

    setZoomDomain([nextStart, nextEnd]);
  };

  const applyDomainShift = useCallback(
    (shift: number) => {
      if (!normalizedDomain || totalPoints === 0 || !shift) {
        return;
      }

      const maxIndex = totalPoints - 1;
      let nextStart = normalizedDomain[0] + shift;
      let nextEnd = normalizedDomain[1] + shift;

      if (nextStart < 0) {
        nextEnd = Math.min(nextEnd - nextStart, maxIndex);
        nextStart = 0;
      }

      if (nextEnd > maxIndex) {
        const overshoot = nextEnd - maxIndex;
        nextStart = Math.max(nextStart - overshoot, 0);
        nextEnd = maxIndex;
      }

      if (nextStart <= 0 && nextEnd >= maxIndex) {
        setZoomDomain(null);
        return;
      }

      setZoomDomain([nextStart, nextEnd]);
    },
    [normalizedDomain, totalPoints],
  );

  const handleZoomOut = () => {
    if (!normalizedDomain || totalPoints === 0) {
      return;
    }

    const maxIndex = totalPoints - 1;
    const extendStart = Math.min(zoomStep, normalizedDomain[0]);
    const extendEnd = Math.min(zoomStep, maxIndex - normalizedDomain[1]);
    const nextStart = normalizedDomain[0] - extendStart;
    const nextEnd = normalizedDomain[1] + extendEnd;

    if (nextStart <= 0 && nextEnd >= maxIndex) {
      setZoomDomain(null);
      return;
    }

    setZoomDomain([nextStart, nextEnd]);
  };

  const canZoomIn = totalPoints > minVisiblePoints && activeRange > minVisiblePoints;
  const canZoomOut = Boolean(normalizedDomain);
  const isZoomed = Boolean(normalizedDomain);

  const handlePanStart = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setIsPanning(true);
    panStateRef.current = { lastX: event.clientX, remainder: 0, lastXDelta: 0 };
  };

  const performPan = useCallback(() => {
    if (!isPanning || !isZoomed || !normalizedDomain || activeRange <= 1) {
      return;
    }

    const width = resolvedChartRef.current?.clientWidth ?? 0;
    if (!width) {
      return;
    }

    const deltaX = panStateRef.current.lastXDelta;
    if (!deltaX) {
      return;
    }

    const pixelsPerPoint = width / activeRange;
    if (!pixelsPerPoint) {
      return;
    }

    const rawShift = -(deltaX / pixelsPerPoint) + panStateRef.current.remainder;
    const roundedShift = rawShift > 0 ? Math.floor(rawShift) : Math.ceil(rawShift);

    panStateRef.current.remainder = rawShift - roundedShift;
    panStateRef.current.lastXDelta = 0;

    if (roundedShift !== 0) {
      applyDomainShift(roundedShift);
    }
  }, [activeRange, applyDomainShift, isPanning, isZoomed, normalizedDomain, resolvedChartRef]);

  const accumulatePanDelta = useCallback(
    (clientX: number) => {
      if (!isPanning) {
        return;
      }
      const deltaX = clientX - panStateRef.current.lastX;
      if (deltaX === 0) {
        return;
      }
      panStateRef.current.lastX = clientX;
      panStateRef.current.lastXDelta += deltaX;
      performPan();
    },
    [isPanning, performPan],
  );

  const handlePanMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning) {
      return;
    }
    event.preventDefault();
    accumulatePanDelta(event.clientX);
  };

  const handlePanEnd = useCallback(() => {
    if (!isPanning) {
      return;
    }
    setIsPanning(false);
    panStateRef.current = { lastX: 0, remainder: 0, lastXDelta: 0 };
  }, [isPanning]);

  useEffect(() => {
    if (!isPanning) {
      return;
    }

    const handleWindowMouseMove = (event: MouseEvent) => {
      accumulatePanDelta(event.clientX);
    };

    const handleWindowMouseUp = () => handlePanEnd();

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
    window.addEventListener('blur', handleWindowMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      window.removeEventListener('blur', handleWindowMouseUp);
    };
  }, [accumulatePanDelta, handlePanEnd, isPanning]);

  if (!data.length) {
    return <div className={styles.empty}>No data for the current selection.</div>;
  }

  const chartProps = {
    data: displayData,
    margin: { top: 16, right: 24, left: 8, bottom: 60 },
  };

  const renderSeries = (Component: typeof Line | typeof Area) =>
    variations
      .filter((variation) => selected.includes(variation.id))
      .map((variation) => {
        const props = {
          key: variation.id,
          dataKey: `values.${variation.id}`,
          stroke: variation.color,
          fill: variation.color,
          strokeWidth: 2.5,
          dot: false,
          isAnimationActive: false,
          connectNulls: false,
        };

        if (Component === Area) {
          return (
            <Area
              {...props}
              fillOpacity={0.15}
              type={lineStyle === 'smooth' ? 'monotone' : 'linear'}
            />
          );
        }

        return (
          <Component
            {...props}
            type={lineStyle === 'smooth' ? 'monotone' : lineStyle === 'line' ? 'linear' : 'step'}
          />
        );
      });

  const chartContent = lineStyle === 'area' ? (
    <AreaChart {...chartProps}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
      <XAxis
        dataKey="label"
        tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        stroke="var(--border-subtle)"
      />
      <YAxis
        tickFormatter={(value: number) => `${value.toFixed(0)}%`}
        domain={['auto', 'auto']}
        tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        stroke="var(--border-subtle)"
        width={48}
      />
      <Tooltip
        content={<MetricTooltip getName={getName} />}
        cursor={{ stroke: 'var(--cursor)', strokeWidth: 1 }}
        wrapperStyle={{ outline: 'none' }}
      />
      {renderSeries(Area)}
    </AreaChart>
  ) : (
    <LineChart {...chartProps}>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
      <XAxis
        dataKey="label"
        tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        stroke="var(--border-subtle)"
      />
      <YAxis
        tickFormatter={(value: number) => `${value.toFixed(0)}%`}
        domain={['auto', 'auto']}
        tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
        stroke="var(--border-subtle)"
        width={48}
      />
      <Tooltip
        content={<MetricTooltip getName={getName} />}
        cursor={{ stroke: 'var(--cursor)', strokeWidth: 1 }}
        wrapperStyle={{ outline: 'none' }}
      />
      {renderSeries(Line)}
    </LineChart>
  );

  return (
    <div
      className={styles.chartWrapper}
      ref={resolvedChartRef}
      data-pannable={isZoomed}
      data-panning={isPanning}
      onMouseDown={handlePanStart}
      onMouseMove={handlePanMove}
      onMouseUp={handlePanEnd}
      onWheel={(event) => {
        if (!isZoomed || activeRange <= 1) {
          return;
        }

        const dominantDelta =
          Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;

        if (!dominantDelta) {
          return;
        }

        event.preventDefault();

        const direction = dominantDelta > 0 ? 1 : -1;
        const magnitude =
          Math.max(1, Math.round(activeRange * 0.15)) *
          Math.max(1, Math.round(Math.abs(dominantDelta) / 100));

        applyDomainShift(direction * magnitude);
      }}
    >
      {totalPoints > 0 && (
        <div className={styles.zoomControls} role="group" aria-label="Chart zoom controls">
          {isZoomed && (
            <button
              type="button"
              onClick={handleResetZoom}
              className={styles.resetZoom}
              aria-label="Reset zoom"
            >
              Reset
            </button> 
          )}
          <button
            type="button"
            className={styles.zoomButton}
            onClick={handleZoomOut}
            aria-label="Zoom out"
            disabled={!canZoomOut}
          >
            -
          </button>
          <button
            type="button"
            className={styles.zoomButton}
            onClick={handleZoomIn}
            aria-label="Zoom in"
            disabled={!canZoomIn}
          >
            +
          </button>
        </div>
      )}
      <ResponsiveContainer width="100%" height="100%">
        {chartContent}
      </ResponsiveContainer>
    </div>
  );
};