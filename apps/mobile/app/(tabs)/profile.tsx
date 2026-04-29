import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth, useUser } from '@clerk/clerk-expo'

export default function ProfileScreen() {
  const { signOut }    = useAuth()
  const { user }       = useUser()
  const router         = useRouter()

  const fullName  = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'SILUETA User'
  const email     = user?.primaryEmailAddress?.emailAddress ?? ''
  const initials  = (user?.firstName?.[0] ?? 'S').toUpperCase()

  const MENU_ITEMS = [
    { icon: '📏', label: 'Body Timeline',   route: '/body-timeline'  },
    { icon: '🌿', label: 'Sustainability',  route: '/sustainability' },
    { icon: '📅', label: 'Outfit Calendar', route: '/calendar'      },
    { icon: '⚙️', label: 'Settings',        route: '/settings'      },
  ]

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      {/* Avatar */}
      <View style={s.profileCard}>
        <View style={s.avatar}>
          <Text style={s.initials}>{initials}</Text>
        </View>
        <Text style={s.name}>{fullName}</Text>
        <Text style={s.email}>{email}</Text>
        <View style={s.badges}>
          <View style={s.badge}><Text style={s.badgeText}>Beta user</Text></View>
          <View style={s.badge}><Text style={s.badgeText}>SILUETA</Text></View>
        </View>
      </View>

      {/* Stats row */}
      <View style={s.statsRow}>
        {[
          { label: 'Outfits',  val: '—' },
          { label: 'Shared',   val: '—' },
          { label: 'Followers',val: '—' },
          { label: 'Following',val: '—' },
        ].map(stat => (
          <View key={stat.label} style={s.stat}>
            <Text style={s.statVal}>{stat.val}</Text>
            <Text style={s.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Menu */}
      <View style={s.menu}>
        {MENU_ITEMS.map(item => (
          <TouchableOpacity
            key={item.label}
            style={s.menuItem}
            onPress={() => router.push(item.route as never)}>
            <Text style={s.menuIcon}>{item.icon}</Text>
            <Text style={s.menuLabel}>{item.label}</Text>
            <Text style={s.menuChevron}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Sign out */}
      <TouchableOpacity style={s.signOut} onPress={() => signOut()}>
        <Text style={s.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={s.version}>SILUETA v0.1.0 · Your Shape, Your Style</Text>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#fafafa' },
  content:     { padding: 20, paddingBottom: 40, alignItems: 'center' },
  profileCard: { alignItems: 'center', backgroundColor: '#fff', width: '100%',
                 borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#e5e7eb',
                 marginBottom: 16 },
  avatar:      { width: 72, height: 72, borderRadius: 36, backgroundColor: '#000',
                 alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  initials:    { color: '#fff', fontSize: 28, fontWeight: '700' },
  name:        { fontSize: 20, fontWeight: '700', color: '#000', marginBottom: 2 },
  email:       { fontSize: 13, color: '#6b7280', marginBottom: 12 },
  badges:      { flexDirection: 'row', gap: 8 },
  badge:       { backgroundColor: '#f3f4f6', paddingHorizontal: 10, paddingVertical: 4,
                 borderRadius: 20 },
  badgeText:   { fontSize: 11, fontWeight: '600', color: '#374151' },
  statsRow:    { flexDirection: 'row', justifyContent: 'space-around', width: '100%',
                 backgroundColor: '#fff', borderRadius: 16, padding: 16,
                 borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 16 },
  stat:        { alignItems: 'center' },
  statVal:     { fontSize: 20, fontWeight: '700', color: '#000' },
  statLabel:   { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  menu:        { width: '100%', backgroundColor: '#fff', borderRadius: 16,
                 borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 16,
                 overflow: 'hidden' },
  menuItem:    { flexDirection: 'row', alignItems: 'center', padding: 16,
                 borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  menuIcon:    { fontSize: 20, marginRight: 12 },
  menuLabel:   { flex: 1, fontSize: 14, fontWeight: '600', color: '#111' },
  menuChevron: { fontSize: 20, color: '#9ca3af' },
  signOut:     { width: '100%', backgroundColor: '#fff', borderRadius: 16, padding: 16,
                 alignItems: 'center', borderWidth: 1.5, borderColor: '#fee2e2',
                 marginBottom: 24 },
  signOutText: { fontSize: 14, fontWeight: '700', color: '#ef4444' },
  version:     { fontSize: 11, color: '#d1d5db' },
})
