import { useMemo, useRef, useState } from 'react';
import { ConversionChart } from './components/ConversionChart/ConversionChart';
import { GranularityToggle } from './components/GranularityToggle/GranularityToggle';
import { LineStyleSelector } from './components/LineStyleSelector/LineStyleSelector';
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle';
import { VariationSelector } from './components/VariationSelector/VariationSelector';
import { dailyRows, variations } from './data/abTestData';
import type { Granularity, LineStyle, Theme, VariationId } from './types/abTest';
import { buildChartData, getVisibleData } from './utils/transformData';
import html2canvas from 'html2canvas';
import styles from './App.module.css';

const chartData = buildChartData(dailyRows, variations);

const App = () => {
  const [selectedVariations, setSelectedVariations] = useState<VariationId[]>(
    () => variations.map((variation) => variation.id),
  );
  const [granularity, setGranularity] = useState<Granularity>('day');
  const [lineStyle, setLineStyle] = useState<LineStyle>('line');
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme') as Theme | null;
    return saved || 'dark';
  });
  const chartRef = useRef<HTMLDivElement>(null);

  const currentData = chartData[granularity];
  const visibleData = useMemo(
    () => getVisibleData(currentData, selectedVariations),
    [currentData, selectedVariations],
  );

  const handleVariationToggle = (id: VariationId) => {
    setSelectedVariations((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleExportPNG = async () => {
    if (!chartRef.current) return;

    chartRef.current.setAttribute('data-exporting', 'true');

    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: theme === 'dark' ? '#020617' : '#ffffff',
        scale: 2,
      });
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `conversion-chart-${granularity}-${new Date().getTime()}.png`;
      link.href = url;
      link.click();
    } catch (error) {
      console.error('Failed to export chart:', error);
    } finally {
      chartRef.current.removeAttribute('data-exporting');
    }
  };

  useMemo(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const subtitle =
    granularity === 'day'
      ? 'Daily conversion rate across A/B test variations'
      : 'Weekly conversion rate across A/B test variations';

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div>
          <p className={styles.label}>Experiment health</p>
          <h1>Conversion performance</h1>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        <div className={styles.headerControls}>
          <GranularityToggle value={granularity} onChange={setGranularity} />
          <ThemeToggle value={theme} onChange={handleThemeChange} />
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <p className={styles.label}>Conversion rate</p>
            <h2>{granularity === 'day' ? 'Daily view' : 'Weekly view'}</h2>
          </div>
          <div className={styles.chartControls}>
            <LineStyleSelector value={lineStyle} onChange={setLineStyle} />
            <button
              type="button"
              onClick={handleExportPNG}
              className={styles.exportButton}
              aria-label="Export chart as PNG"
            >
              Export PNG
            </button>
          </div>
        </div>
        <ConversionChart
          data={visibleData}
          variations={variations}
          selected={selectedVariations}
          lineStyle={lineStyle}
          chartRef={chartRef}
        />
      </section>

      <section className={styles.selectorSection}>
        <div className={styles.selectorHeader}>
          <div>
            <p className={styles.label}>Variations</p>
            <h2>Show or hide lines</h2>
          </div>
          <p className={styles.hint}>At least one variation must stay visible</p>
        </div>
        <VariationSelector
          variations={variations}
          selected={selectedVariations}
          onToggle={handleVariationToggle}
        />
      </section>
    </div>
  );
};

export default App;
