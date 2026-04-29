import { useEffect, useState } from 'react'
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native'
import { useAuth } from '@clerk/clerk-expo'
import { getWardrobe, getRecommendations } from '@/lib/api'

interface WardrobeItem {
  id: string; name: string | null; category: string; color: string | null
}

interface Selection {
  top: WardrobeItem | null
  bottom: WardrobeItem | null
  shoes: WardrobeItem | null
}

function colorHex(color: string | null): string {
  const map: Record<string, string> = {
    black: '#1a1a1a', white: '#f0f0f0', grey: '#9ca3af', gray: '#9ca3af',
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e',
    navy: '#1e3a5f', beige: '#d4b896', brown: '#92400e',
  }
  return map[(color ?? '').toLowerCase()] ?? '#d1d5db'
}

export default function TryOnScreen() {
  const { getToken }    = useAuth()
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([])
  const [selected, setSelected] = useState<Selection>({ top: null, bottom: null, shoes: null })
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const token = await getToken()
        if (!token) return
        const data = await getWardrobe(token, '?limit=60') as { items: WardrobeItem[] }
        setWardrobe(data.items ?? [])
      } catch { /* ignore */ }
      finally { setLoading(false) }
    })()
  }, [getToken])

  const tops    = wardrobe.filter(i => i.category === 'top')
  const bottoms = wardrobe.filter(i => i.category === 'bottom')
  const shoes   = wardrobe.filter(i => i.category === 'shoes')

  const hasItems = selected.top || selected.bottom || selected.shoes

  const handleSave = async () => {
    const token = await getToken()
    if (!token) return
    setSaving(true)
    try {
      await fetch(`${process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'}/api/outfits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name:        `Mobile Outfit`,
          topItemId:    selected.top?.id    ?? null,
          bottomItemId: selected.bottom?.id ?? null,
          shoesItemId:  selected.shoes?.id  ?? null,
        }),
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <ScrollView style={s.container} contentContainerStyle={s.content}>
      {/* Avatar preview */}
      <View style={s.avatar}>
        <Text style={s.avatarIcon}>🧍</Text>
        <View style={s.outfitDots}>
          {[selected.top, selected.bottom, selected.shoes].map((item, i) =>
            item ? (
              <View key={i} style={s.dotRow}>
                <View style={[s.dot, { backgroundColor: colorHex(item.color) }]} />
                <Text style={s.dotLabel}>{item.name}</Text>
              </View>
            ) : null
          )}
        </View>
        <Text style={s.avatarNote}>3D avatar renders with Three.js on web</Text>
      </View>

      {loading ? (
        <ActivityIndicator color="#000" />
      ) : (
        <>
          <ItemPicker
            label="👔 Tops"
            items={tops}
            selected={selected.top}
            onSelect={item => setSelected(s2 => ({ ...s2, top: s2.top?.id === item.id ? null : item }))}
          />
          <ItemPicker
            label="👖 Bottoms"
            items={bottoms}
            selected={selected.bottom}
            onSelect={item => setSelected(s2 => ({ ...s2, bottom: s2.bottom?.id === item.id ? null : item }))}
          />
          <ItemPicker
            label="👟 Shoes"
            items={shoes}
            selected={selected.shoes}
            onSelect={item => setSelected(s2 => ({ ...s2, shoes: s2.shoes?.id === item.id ? null : item }))}
          />

          <TouchableOpacity
            style={[s.saveBtn, (!hasItems || saving) && s.saveBtnDisabled]}
            onPress={handleSave}
            disabled={!hasItems || saving}>
            <Text style={s.saveBtnText}>
              {saved ? '✅ Saved!' : saving ? 'Saving…' : '💾 Save Outfit'}
            </Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  )
}

function ItemPicker({ label, items, selected, onSelect }: {
  label: string
  items: WardrobeItem[]
  selected: WardrobeItem | null
  onSelect: (item: WardrobeItem) => void
}) {
  return (
    <View style={s.section}>
      <Text style={s.sectionLabel}>{label}</Text>
      {items.length === 0 ? (
        <Text style={s.emptySection}>No items — add from Wardrobe tab</Text>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.row}>
          {items.map(item => (
            <TouchableOpacity
              key={item.id}
              onPress={() => onSelect(item)}
              style={[s.item, selected?.id === item.id && s.itemActive]}>
              <View style={[s.swatch, { backgroundColor: colorHex(item.color) }]} />
              <Text style={[s.itemLabel, selected?.id === item.id && s.itemLabelActive]}
                numberOfLines={1}>
                {item.name ?? 'Item'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: '#fafafa' },
  content:        { padding: 20, paddingBottom: 40 },
  avatar:         { backgroundColor: '#f3f4f6', borderRadius: 20, padding: 24,
                    alignItems: 'center', marginBottom: 24 },
  avatarIcon:     { fontSize: 64, marginBottom: 12 },
  outfitDots:     { gap: 6, marginBottom: 8 },
  dotRow:         { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot:            { width: 12, height: 12, borderRadius: 6 },
  dotLabel:       { fontSize: 12, color: '#374151' },
  avatarNote:     { fontSize: 10, color: '#9ca3af', marginTop: 8 },
  section:        { marginBottom: 20 },
  sectionLabel:   { fontSize: 14, fontWeight: '700', marginBottom: 10, color: '#111' },
  emptySection:   { fontSize: 12, color: '#9ca3af', fontStyle: 'italic' },
  row:            { flexDirection: 'row' },
  item:           { marginRight: 10, borderRadius: 14, borderWidth: 1.5, borderColor: '#e5e7eb',
                    backgroundColor: '#fff', padding: 10, alignItems: 'center', width: 72 },
  itemActive:     { borderColor: '#000', backgroundColor: '#000' },
  swatch:         { width: 32, height: 32, borderRadius: 16, marginBottom: 6,
                    borderWidth: 1, borderColor: 'rgba(0,0,0,0.08)' },
  itemLabel:      { fontSize: 9, color: '#374151', textAlign: 'center' },
  itemLabelActive: { color: '#fff' },
  saveBtn:        { backgroundColor: '#000', borderRadius: 16, paddingVertical: 16,
                    alignItems: 'center', marginTop: 8 },
  saveBtnDisabled: { opacity: 0.35 },
  saveBtnText:    { color: '#fff', fontWeight: '700', fontSize: 15 },
})
