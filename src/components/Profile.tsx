// 처음 켤 때: 농부 이름과 성별 정하기. 이름은 좌상단 상태창에, 성별은 옷 그림(남 · 여)과 꼬마가 부르는 호칭에 쓰인다.

import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'
import { NAME_MAX, type Gender } from '../game/shop'
import { colors, fonts } from '../theme'
import { Modal } from './Orchard'
import { YellowButton } from './panels/Panels'
import Sprite from './Sprite'
import T from './T'

const GENDERS: { id: Gender; label: string; sprite: 'skin_straw' | 'skin_f_straw' }[] = [
  { id: 'f', label: '여자', sprite: 'skin_f_straw' },
  { id: 'm', label: '남자', sprite: 'skin_straw' },
]

export function ProfileSetup({ onDone }: { onDone: (name: string, gender: Gender) => boolean }) {
  const [name, setName] = useState('')
  const [gender, setGender] = useState<Gender | null>(null)
  const ok = name.trim().length > 0 && gender !== null
  return (
    <Modal maxWidth={360} onClose={() => {}}>
      <T bold style={{ fontSize: 18, color: '#5a4024' }}>어서 와요, 새 농부님!</T>
      <T style={styles.note}>하늘섬 농장의 주인이 될 농부님의 이름을 알려 주세요.</T>
      <TextInput
        value={name}
        onChangeText={(t) => setName(t.slice(0, NAME_MAX))}
        placeholder="이름 (최대 8글자)"
        placeholderTextColor="#b8a080"
        maxLength={NAME_MAX}
        autoCorrect={false}
        returnKeyType="done"
        accessibilityLabel="농부 이름"
        style={styles.input}
      />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {GENDERS.map((g) => (
          <Pressable
            key={g.id}
            onPress={() => setGender(g.id)}
            accessibilityRole="radio"
            accessibilityState={{ selected: gender === g.id }}
            accessibilityLabel={g.label}
            style={[styles.pick, gender === g.id && styles.pickOn]}
          >
            <Sprite name={g.sprite} size={56} />
            <T bold style={{ fontSize: 14, color: gender === g.id ? '#ffffff' : '#5a4024' }}>{g.label}</T>
          </Pressable>
        ))}
      </View>
      <View style={{ alignSelf: 'stretch', opacity: ok ? 1 : 0.5 }}>
        <YellowButton label="농장 시작하기" onPress={() => ok && onDone(name, gender!)} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  note: { fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center' },
  input: { alignSelf: 'stretch', fontSize: 16, fontFamily: fonts.bold, color: '#5a4024', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 2, borderColor: '#c8a878', backgroundColor: '#fffaf0', textAlign: 'center' },
  pick: { width: 110, paddingVertical: 8, gap: 4, alignItems: 'center', borderWidth: 2, borderColor: '#d8c098', backgroundColor: '#fff6e0' },
  pickOn: { backgroundColor: '#e8907a', borderColor: '#b8604a' },
})
