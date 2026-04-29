import { useEffect, useState } from 'react'
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native'
import { useAuth } from '@clerk/clerk-expo'
import { getFeed, toggleLike } from '@/lib/api'

interface FeedItem {
  id:            string
  likedByMe:     boolean
  likesCount:    number
  commentsCount: number
  createdAt:     string
  sharedByUser:  { id: string; firstName: string | null; lastName: string | null }
  outfit: {
    name?:       string | null
    topItem?:    { name: string | null; color: string | null } | null
    bottomItem?: { name: string | null; color: string | null } | null
    shoesItem?:  { name: string | null; color: string | null } | null
  }
}

function colorHex(color: string | null): string {
  const map: Record<string, string> = {
    black: '#1a1a1a', white: '#f0f0f0', grey: '#9ca3af', gray: '#9ca3af',
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e',
    navy: '#1e3a5f', beige: '#d4b896', brown: '#92400e',
  }
  return map[(color ?? '').toLowerCase()] ?? '#d1d5db'
}

export default function SocialScreen() {
  const { getToken } = useAuth()
  const [feed,    setFeed]    = useState<FeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState<'discover' | 'following'>('discover')

  const load = async (type: 'discover' | 'following') => {
    setLoading(true)
    try {
      const token = await getToken()
      if (!token) return
      const data = await getFeed(token, type) as { feed: FeedItem[] }
      setFeed(data.feed ?? [])
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load(tab) }, [tab])

  const handleLike = async (shareId: string) => {
    const token = await getToken()
    if (!token) return
    const data = await toggleLike(token, shareId)
    setFeed(prev => prev.map(f =>
      f.id === shareId ? { ...f, likedByMe: data.liked, likesCount: data.likesCount } : f
    ))
  }

  const renderItem = ({ item }: { item: FeedItem }) => {
    const author = [item.sharedByUser.firstName, item.sharedByUser.lastName]
      .filter(Boolean).join(' ') || 'Anonymous'
    const items = [item.outfit.topItem, item.outfit.bottomItem, item.outfit.shoesItem].filter(Boolean)

    return (
      <View style={s.card}>
        {/* Author */}
        <View style={s.cardHeader}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{author[0]?.toUpperCase() ?? '?'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.author}>{author}</Text>
            <Text style={s.date}>
              {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
          </View>
        </View>

        {/* Outfit preview */}
        <View style={s.outfitRow}>
          {items.map((i, idx) => i ? (
            <View key={idx} style={s.itemChip}>
              <View style={[s.colorDot, { backgroundColor: colorHex(i.color) }]} />
              <Text style={s.itemName} numberOfLines={1}>{i.name ?? '—'}</Text>
            </View>
          ) : null)}
        </View>

        {/* Actions */}
        <View style={s.actions}>
          <TouchableOpacity onPress={() => handleLike(item.id)} style={s.actionBtn}>
            <Text style={[s.actionText, item.likedByMe && { color: '#ef4444' }]}>
              {item.likedByMe ? '❤️' : '🤍'} {item.likesCount}
            </Text>
          </TouchableOpacity>
          <View style={s.actionBtn}>
            <Text style={s.actionText}>💬 {item.commentsCount}</Text>
          </View>
        </View>
      </View>
    )
  }

  return (
    <View style={s.container}>
      {/* Tab toggle */}
      <View style={s.tabRow}>
        {(['discover', 'following'] as const).map(t => (
          <TouchableOpacity key={t} onPress={() => setTab(t)}
            style={[s.tab, tab === t && s.tabActive]}>
            <Text style={[s.tabText, tab === t && s.tabTextActive]}>
              {t === 'discover' ? '🌍 Discover' : '👥 Following'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#000" />
      ) : (
        <FlatList
          data={feed}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          contentContainerStyle={s.list}
          ListEmptyComponent={
            <View style={s.emptyState}>
              <Text style={s.emptyIcon}>👗</Text>
              <Text style={s.emptyText}>No outfits shared yet</Text>
            </View>
          }
        />
      )}
    </View>
  )
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#fafafa' },
  tabRow:       { flexDirection: 'row', padding: 12, gap: 8 },
  tab:          { flex: 1, paddingVertical: 8, borderRadius: 12,
                  backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#e5e7eb',
                  alignItems: 'center' },
  tabActive:    { backgroundColor: '#000', borderColor: '#000' },
  tabText:      { fontSize: 13, fontWeight: '600', color: '#6b7280' },
  tabTextActive: { color: '#fff' },
  list:         { padding: 16, gap: 12 },
  card:         { backgroundColor: '#fff', borderRadius: 16, padding: 14,
                  borderWidth: 1, borderColor: '#e5e7eb' },
  cardHeader:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  avatar:       { width: 36, height: 36, borderRadius: 18, backgroundColor: '#000',
                  alignItems: 'center', justifyContent: 'center' },
  avatarText:   { color: '#fff', fontWeight: '700', fontSize: 14 },
  author:       { fontSize: 13, fontWeight: '700', color: '#111' },
  date:         { fontSize: 11, color: '#9ca3af' },
  outfitRow:    { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  itemChip:     { flexDirection: 'row', alignItems: 'center', gap: 6,
                  backgroundColor: '#f9fafb', borderRadius: 20, paddingHorizontal: 10,
                  paddingVertical: 4 },
  colorDot:     { width: 10, height: 10, borderRadius: 5 },
  itemName:     { fontSize: 11, color: '#374151', maxWidth: 80 },
  actions:      { flexDirection: 'row', gap: 16 },
  actionBtn:    { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText:   { fontSize: 13, color: '#6b7280', fontWeight: '600' },
  emptyState:   { alignItems: 'center', paddingTop: 60 },
  emptyIcon:    { fontSize: 40, marginBottom: 8 },
  emptyText:    { fontSize: 14, color: '#9ca3af' },
})
