import React from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { MonthlyMetric, CategoryMetric } from '../../types';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  delay?: number;
}

const categoryLabels: Record<string, string> = {
  potholes: 'Baches',
  street_lights: 'Alumbrado',
  green_areas: 'Áreas Verdes',
  garbage: 'Limpieza',
  water: 'Fugas Agua',
  infrastructure: 'Infraestructura',
};

export function ChartCard({ title, subtitle, children, delay = 0 }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card className="bg-white border-slate-200/90 shadow-sm text-slate-900 overflow-hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-slate-900 tracking-tight">{title}</CardTitle>
          {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </motion.div>
  );
}

const COLORS = ['#059669', '#0d9488', '#d97706', '#dc2626', '#7c3aed', '#2563eb'];

interface AreaChartComponentProps {
  data: MonthlyMetric[];
  delay?: number;
}

export function AreaChartComponent({ data, delay = 0 }: AreaChartComponentProps) {
  return (
    <ChartCard title="Reportes Mensuales" subtitle="Reportados vs Resueltos" delay={delay}>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#059669" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
          <YAxis stroke="#64748b" fontSize={11} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              color: '#0f172a',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            }}
          />
          <Area
            type="monotone"
            dataKey="reported"
            name="Reportados"
            stroke="#0d9488"
            fill="url(#colorReported)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="resolved"
            name="Resueltos"
            stroke="#059669"
            fill="url(#colorResolved)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface BarChartComponentProps {
  data: { zone: string; count: number }[];
  delay?: number;
}

export function BarChartComponent({ data, delay = 0 }: BarChartComponentProps) {
  return (
    <ChartCard title="Incidentes por Zona" subtitle="Distribución en la ciudad" delay={delay}>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="zone" stroke="#64748b" fontSize={11} />
          <YAxis stroke="#64748b" fontSize={11} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              color: '#0f172a',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            }}
          />
          <Bar dataKey="count" name="Cantidad" fill="#059669" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

interface PieChartComponentProps {
  data: CategoryMetric[];
  delay?: number;
}

export function PieChartComponent({ data, delay = 0 }: PieChartComponentProps) {
  return (
    <ChartCard title="Incidentes por Categoría" delay={delay}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={4}
              dataKey="count"
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                color: '#0f172a',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="w-full sm:w-1/2 space-y-1.5 pt-2 sm:pt-0">
          {data.map((item, index) => (
            <div key={item.category} className="flex items-center gap-2">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="text-xs text-slate-600 flex-1 truncate font-medium">
                {categoryLabels[item.category] || item.category}
              </span>
              <span className="text-xs font-bold text-slate-900">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
