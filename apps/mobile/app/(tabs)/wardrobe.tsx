import { useEffect, useState } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, TextInput,
} from 'react-native'
import { useAuth } from '@clerk/clerk-expo'
import { getWardrobe } from '@/lib/api'

interface WardrobeItem {
  id:       string
  name:     string | null
  category: string
  color:    string | null
  season:   string
  type:     string | null
  aiConfidence?: number | null
}

const CATEGORY_ICONS: Record<string, string> = {
  top: '👔', bottom: '👖', shoes: '👟',
  outerwear: '🧥', accessory: '💍', dress: '👗', other: '🗂️',
}

const FILTERS = ['All', 'top', 'bottom', 'shoes', 'outerwear', 'dress', 'accessory']

export default function WardrobeScreen() {
  const { getToken }   = useAuth()
  const [items,    setItems]    = useState<WardrobeItem[]>([])
  const [loading,  setLoading]  = useState(true)
  const [filter,   setFilter]   = useState('All')
  const [search,   setSearch]   = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        const token = await getToken()
        if (!token) return
        const data  = await getWardrobe(token, '?limit=100') as { items: WardrobeItem[] }
        setItems(data.items ?? [])
      } catch { /* ignore */ }
      finally { setLoading(false) }
    })()
  }, [getToken])

  const visible = items.filter(i => {
    const matchCat    = filter === 'All' || i.category === filter
    const matchSearch = !search || (i.name ?? '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const renderItem = ({ item }: { item: WardrobeItem }) => (
    <View style={s.card}>
      <View style={[s.colorDot, { backgroundColor: colorHex(item.color) }]} />
      <View style={s.info}>
        <Text style={s.name}>{item.name ?? 'Unnamed item'}</Text>
        <Text style={s.meta}>
          {CATEGORY_ICONS[item.category] ?? '🗂️'} {item.category}
          {item.type ? ` · ${item.type}` : ''}  ·  {item.season}
        </Text>
      </View>
    </View>
  )

  return (
    <View style={s.container}>
      {/* Search */}
      <View style={s.searchBar}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search items…"
          placeholderTextColor="#9ca3af"
          style={s.input}
        />
      </View>

      {/* Filter chips */}
      <FlatList
        horizontal
        data={FILTERS}
        keyExtractor={f => f}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.chips}
        renderItem={({ item: f }) => (
          <TouchableOpacity
            onPress={() => setFilter(f)}
            style={[s.chip, filter === f && s.chipActive]}>
            <Text style={[s.chipText, filter === f && s.chipTextActive]}>
              {f === 'All' ? 'All' : `${CATEGORY_ICONS[f] ?? ''} ${f}`}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Items */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#000" />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          contentContainerStyle={s.list}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={s.emptyIcon}>👔</Text>
              <Text style={s.emptyText}>No items found</Text>
            </View>
          }
        />
      )}
    </View>
  )
}

function colorHex(color: string | null): string {
  if (!color) return '#e5e7eb'
  const map: Record<string, string> = {
    black: '#1a1a1a', white: '#f5f5f5', grey: '#9ca3af', gray: '#9ca3af',
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308',
    navy: '#1e3a5f', beige: '#d4b896', brown: '#92400e',
  }
  return map[color.toLowerCase()] ?? '#d1d5db'
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#fafafa' },
  searchBar:    { padding: 16, paddingBottom: 8 },
  input:        { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14,
                  paddingVertical: 10, fontSize: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  chips:        { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  chip:         { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
                  borderWidth: 1.5, borderColor: '#e5e7eb', backgroundColor: '#fff' },
  chipActive:   { backgroundColor: '#000', borderColor: '#000' },
  chipText:     { fontSize: 12, fontWeight: '600', color: '#374151', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },
  list:         { padding: 16, gap: 10 },
  card:         { backgroundColor: '#fff', borderRadius: 14, padding: 14,
                  flexDirection: 'row', alignItems: 'center', gap: 12,
                  borderWidth: 1, borderColor: '#e5e7eb' },
  colorDot:     { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: '#f3f4f6' },
  info:         { flex: 1 },
  name:         { fontSize: 14, fontWeight: '600', color: '#111' },
  meta:         { fontSize: 12, color: '#9ca3af', marginTop: 2, textTransform: 'capitalize' },
  empty:        { alignItems: 'center', paddingTop: 60 },
  emptyIcon:    { fontSize: 40, marginBottom: 8 },
  emptyText:    { fontSize: 14, color: '#9ca3af' },
})
