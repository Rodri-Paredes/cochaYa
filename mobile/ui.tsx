import type {ReactNode} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {ArrowRight, MapPin} from 'lucide-react-native';

export const C = {
  action: '#315F86', actionDark: '#254B6B', navy: '#203649', teal: '#0D9488',
  green: '#059669', ink: '#152238', muted: '#64748B', pale: '#F3F5F7',
  line: '#DDE4EB', white: '#FFFFFF', danger: '#B4233C', amber: '#B76B05',
};

type IconType = typeof ArrowRight;

export function Brand({light = false}: {light?: boolean}) {
  return <View style={styles.brand}>
    <View style={[styles.brandMark, light && {backgroundColor: '#FFFFFF'}]}>
      <MapPin size={19} strokeWidth={2.5} color={light ? C.action : C.white}/>
    </View>
    <Text style={[styles.brandName, light && {color: C.white}]}>cocha<Text style={{color: light ? '#85F2CF' : C.action}}>Ya!</Text></Text>
  </View>;
}

export function Action({label, onPress, variant = 'primary', icon: Icon, disabled = false, compact = false}: {
  label: string; onPress: () => void; variant?: 'primary' | 'outline' | 'light' | 'ghost' | 'danger';
  icon?: IconType; disabled?: boolean; compact?: boolean;
}) {
  const color = variant === 'primary' || variant === 'danger' ? C.white : variant === 'light' ? C.action : C.ink;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}}
    disabled={disabled} onPress={onPress} style={({pressed}) => [
      styles.action, compact && styles.actionCompact,
      variant === 'primary' && {backgroundColor: C.action},
      variant === 'outline' && {backgroundColor: C.white, borderWidth: 1, borderColor: C.line},
      variant === 'light' && {backgroundColor: C.white},
      variant === 'ghost' && {backgroundColor: 'transparent'},
      variant === 'danger' && {backgroundColor: C.danger},
      disabled && {opacity: 0.48}, pressed && {opacity: 0.75},
    ]}>
    <Text style={[styles.actionText, {color}, compact && {fontSize: 13}]}>{label}</Text>
    {Icon && <Icon size={compact ? 16 : 19} strokeWidth={2.2} color={color}/>}
  </Pressable>;
}

export function Surface({children, style}: {children: ReactNode; style?: object}) {
  return <View style={[styles.surface, style]}>{children}</View>;
}

export function Eyebrow({children}: {children: ReactNode}) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function StatusPill({status}: {status: string}) {
  const map: Record<string, [string, string, string]> = {
    pending: ['Recibido', '#FFF4D9', '#936000'],
    in_progress: ['En proceso', '#E6F0FF', '#2456BA'],
    resolved: ['Finalizado', '#DDF7EB', '#067354'],
    closed: ['Validado', '#E9F5F1', '#176452'],
    rejected: ['Rechazado', '#FCE8EC', '#A72A45'],
    duplicate: ['Duplicado', '#EDF0F5', '#536275'],
  };
  const [label, bg, fg] = map[status] || [status, '#EDF0F5', '#536275'];
  return <View style={[styles.pill, {backgroundColor: bg}]}><Text style={[styles.pillText, {color: fg}]}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  brand: {flexDirection: 'row', alignItems: 'center', gap: 9},
  brandMark: {width: 34, height: 34, borderRadius: 11, backgroundColor: C.action, alignItems: 'center', justifyContent: 'center'},
  brandName: {fontSize: 21, fontWeight: '800', letterSpacing: -0.8, color: C.ink},
  action: {minHeight: 52, borderRadius: 15, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9},
  actionCompact: {minHeight: 39, borderRadius: 11, paddingHorizontal: 12},
  actionText: {fontSize: 15, fontWeight: '700'},
  surface: {backgroundColor: C.white, borderRadius: 22, borderWidth: 1, borderColor: C.line, padding: 18, gap: 12},
  eyebrow: {fontSize: 11, fontWeight: '800', letterSpacing: 1.4, color: C.action, textTransform: 'uppercase'},
  pill: {alignSelf: 'flex-start', borderRadius: 100, paddingHorizontal: 10, paddingVertical: 5},
  pillText: {fontSize: 11, fontWeight: '700'},
});
