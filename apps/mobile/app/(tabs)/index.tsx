import { useEffect, useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth, useUser } from '@clerk/clerk-expo'
import { getWardrobeStats } from '@/lib/api'

interface WardrobeStats {
  topCount:       number
  bottomCount:    number
  shoesCount:     number
  outerwearCount: number
  totalCount:     number
}

export default function HomeScreen() {
  const { getToken }  = useAuth()
  const { user }      = useUser()
  const router        = useRouter()
  const [stats,    setStats]    = useState<WardrobeStats | null>(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const token = await getToken()
        if (!token) return
        const data = await getWardrobeStats(token) as { stats: WardrobeStats }
        setStats(data.stats)
      } catch { /* mock — ignore */ }
      finally { setLoading(false) }
    })()
  }, [getToken])

  const firstName = user?.firstName ?? 'there'

  const QUICK_ACTIONS = [
    { label: '📸 Body Scan',   route: '/onboarding/body-scan',    bg: '#000', color: '#fff' },
    { label: '👔 Add Item',    route: '/wardrobe',                 bg: '#000', color: '#fff' },
    { label: '🧍 Try-On',     route: '/try-on',                   bg: '#fff', color: '#000' },
    { label: '✨ AI Stylist',  route: '/recommendations',          bg: '#fff', color: '#000' },
    { label: '📅 Calendar',   route: '/calendar',                 bg: '#fff', color: '#000' },
    { label: '🌿 Eco Score',  route: '/sustainability',           bg: '#fff', color: '#000' },
  ]

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      {/* Greeting */}
      <View style={s.header}>
        <Text style={s.greeting}>Hi, {firstName} 👋</Text>
        <Text style={s.sub}>Your Shape, Your Style</Text>
      </View>

      {/* Wardrobe stats */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Wardrobe</Text>
        {loading ? (
          <ActivityIndicator color="#000" />
        ) : stats ? (
          <View style={s.statRow}>
            {[
              { label: 'Total',    val: stats.totalCount    },
              { label: 'Tops',     val: stats.topCount      },
              { label: 'Bottoms',  val: stats.bottomCount   },
              { label: 'Shoes',    val: stats.shoesCount    },
            ].map(s2 => (
              <View key={s2.label} style={s.stat}>
                <Text style={s.statVal}>{s2.val}</Text>
                <Text style={s.statLabel}>{s2.label}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={s.empty}>Add items to see your wardrobe stats.</Text>
        )}
      </View>

      {/* Quick actions */}
      <Text style={s.sectionTitle}>Quick Actions</Text>
      <View style={s.grid}>
        {QUICK_ACTIONS.map(action => (
          <TouchableOpacity
            key={action.label}
            style={[s.actionBtn, { backgroundColor: action.bg,
              borderWidth: action.bg === '#fff' ? 1.5 : 0,
              borderColor: '#e5e7eb' }]}
            onPress={() => router.push(action.route as never)}>
            <Text style={[s.actionLabel, { color: action.color }]}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* SILUETA branding footer */}
      <View style={s.footer}>
        <Text style={s.footerText}>SILUETA · Your Shape, Your Style</Text>
      </View>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  content:   { padding: 20, paddingBottom: 40 },
  header:    { marginBottom: 24 },
  greeting:  { fontSize: 28, fontWeight: '700', color: '#000' },
  sub:       { fontSize: 14, color: '#6b7280', marginTop: 4 },
  card:      { backgroundColor: '#fff', borderRadius: 16, padding: 16,
               borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 24 },
  cardTitle: { fontSize: 13, fontWeight: '700', color: '#6b7280',
               textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 },
  statRow:   { flexDirection: 'row', justifyContent: 'space-between' },
  stat:      { alignItems: 'center' },
  statVal:   { fontSize: 24, fontWeight: '700', color: '#000' },
  statLabel: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  empty:     { color: '#9ca3af', fontSize: 13 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6b7280',
                  textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 },
  grid:      { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 32 },
  actionBtn: { width: '47%', paddingVertical: 16, paddingHorizontal: 12,
               borderRadius: 14, alignItems: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '700' },
  footer:    { alignItems: 'center', paddingTop: 8 },
  footerText: { fontSize: 11, color: '#d1d5db' },
})
