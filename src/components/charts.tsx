import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { chartColor, fonts, space } from '@/theme/tokens';
import { short } from '@/lib/format';
import { AmountText } from './AmountText';
import { Icon } from './Icon';
import { Txt } from './ui';

export interface Slice {
  label: string;
  value: number;
  color: string; // token chart-1..chart-6
  icon?: string;
}

/** Ambil 5 terbesar + gabungkan sisanya ke "Lainnya" (chart-6). Warna urut chart-1…chart-5. */
export function toSlices(rows: { name: string; total: number; icon: string }[], max = 6): Slice[] {
  const sorted = [...rows].sort((a, b) => b.total - a.total).filter((r) => r.total > 0);
  const top = sorted.slice(0, max - 1);
  const rest = sorted.slice(max - 1);
  const slices: Slice[] = top.map((r, i) => ({ label: r.name, value: r.total, icon: r.icon, color: `chart-${i + 1}` }));
  if (rest.length === 1) slices.push({ label: rest[0].name, value: rest[0].total, icon: rest[0].icon, color: 'chart-6' });
  else if (rest.length > 1) slices.push({ label: 'Lainnya', value: rest.reduce((s, r) => s + r.total, 0), icon: 'more', color: 'chart-6' });
  return slices;
}

export function DonutChart({ data, size = 196, thickness = 26, label, total }: { data: Slice[]; size?: number; thickness?: number; label: string; total: number }) {
  const { c } = useTheme();
  const r = (size - thickness) / 2;
  const circ = 2 * Math.PI * r;
  const sum = data.reduce((s, d) => s + d.value, 0);
  const gap = data.length > 1 ? 3 : 0;
  let offset = 0;
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }} accessibilityLabel={`${label}: ${data.map((d) => `${d.label} ${Math.round((d.value / (sum || 1)) * 100)}%`).join(', ')}`}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          {sum === 0 ? (
            <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.sageSoft} strokeWidth={thickness} fill="none" />
          ) : (
            data.map((d, i) => {
              const len = (d.value / sum) * circ;
              const seg = Math.max(len - gap, 0.5);
              const el = (
                <Circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={chartColor(c, d.color)}
                  strokeWidth={thickness}
                  fill="none"
                  strokeDasharray={`${seg} ${circ}`}
                  strokeDashoffset={-offset}
                />
              );
              offset += len;
              return el;
            })
          )}
        </G>
      </Svg>
      <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: thickness + 8 }}>
        <Txt v="caption" color="inkMuted" style={{ textAlign: 'center' }}>
          {label}
        </Txt>
        <AmountText value={total} size="md" kind="strong" style={{ fontSize: 18, lineHeight: 24 }} />
      </View>
    </View>
  );
}

export function CategoryLegend({ data, total }: { data: Slice[]; total?: number }) {
  const { c } = useTheme();
  const sum = total ?? data.reduce((s, d) => s + d.value, 0);
  return (
    <View style={{ gap: space[3] }}>
      {data.map((d, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
          <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: chartColor(c, d.color) }} />
          {d.icon ? <Icon name={d.icon} size={18} color={c.inkStrong} /> : null}
          <Txt v="label" color="inkStrong" style={{ flex: 1, fontFamily: fonts[600] }} numberOfLines={1}>
            {d.label}
          </Txt>
          <AmountText value={d.value} size="sm" kind="strong" />
          <Txt v="caption" color="inkMuted" style={{ width: 40, textAlign: 'right' }}>
            {sum > 0 ? `${Math.round((d.value / sum) * 100)}%` : '0%'}
          </Txt>
        </View>
      ))}
    </View>
  );
}

export interface BarPoint {
  month: string;
  income: number;
  expense: number;
  current?: boolean;
}

export function BarChart({ data, width = 320, height = 190, label }: { data: BarPoint[]; width?: number; height?: number; label?: string }) {
  const { c } = useTheme();
  const left = 40;
  const bottom = 24;
  const top = 8;
  const plotH = height - bottom - top;
  const plotW = width - left - 4;
  const maxV = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
  const step = niceStep(maxV / 4);
  const yMax = step * 4;
  const groupW = plotW / Math.max(data.length, 1);
  const barW = Math.min(14, groupW / 3);
  return (
    <View accessibilityLabel={label ?? 'Pemasukan vs pengeluaran per bulan'}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {[0, 1, 2, 3, 4].map((i) => {
          const y = top + plotH - (plotH * i) / 4;
          return (
            <G key={i}>
              <Line x1={left} x2={width} y1={y} y2={y} stroke={c.line} strokeWidth={1} />
              <SvgText x={left - 6} y={y + 4} fontSize={11} fontFamily={fonts[600]} fill={c.inkMuted} textAnchor="end">
                {i === 0 ? '0' : short(step * i)}
              </SvgText>
            </G>
          );
        })}
        {data.map((d, i) => {
          const cx = left + groupW * i + groupW / 2;
          const hi = (d.income / yMax) * plotH;
          const he = (d.expense / yMax) * plotH;
          return (
            <G key={i}>
              <Rect x={cx - barW - 1.5} y={top + plotH - hi} width={barW} height={Math.max(hi, 0)} rx={4} fill={c.income} />
              <Rect x={cx + 1.5} y={top + plotH - he} width={barW} height={Math.max(he, 0)} rx={4} fill={c.terracotta} />
              <SvgText x={cx} y={height - 6} fontSize={11} fontFamily={d.current ? fonts[700] : fonts[600]} fill={d.current ? c.inkStrong : c.inkMuted} textAnchor="middle">
                {d.month}
              </SvgText>
            </G>
          );
        })}
      </Svg>
      <View style={{ flexDirection: 'row', gap: space[4], marginTop: space[2] }}>
        <LegendDot color={c.income} label="Pemasukan" />
        <LegendDot color={c.terracotta} label="Pengeluaran" />
      </View>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Txt v="caption" color="inkMuted">
        {label}
      </Txt>
    </View>
  );
}

function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / pow;
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return nice * pow;
}
