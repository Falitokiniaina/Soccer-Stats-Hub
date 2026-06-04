import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@clerk/clerk-expo";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useSocket } from "@/contexts/SocketContext";
import { useGetChatMessages } from "@workspace/api-client-react";

const ROOM = "global";

interface ChatMsg {
  id: number | string;
  displayName: string;
  content: string;
  emoji: string | null;
  createdAt: string;
  userId: string | null;
}

function Bubble({ msg, isMe, colors }: { msg: ChatMsg; isMe: boolean; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isMe ? colors.primary : colors.card,
            borderColor: isMe ? colors.primary : colors.border,
            borderRadius: colors.radius + 4,
            alignSelf: isMe ? "flex-end" : "flex-start",
          },
        ]}
      >
        {!isMe && (
          <Text style={[styles.bubbleName, { color: colors.accent }]}>{msg.displayName}</Text>
        )}
        <Text style={[styles.bubbleText, { color: isMe ? colors.primaryForeground : colors.foreground }]}>
          {msg.emoji ? `${msg.emoji} ` : ""}{msg.content}
        </Text>
        <Text style={[styles.bubbleTime, { color: isMe ? colors.primaryForeground + "99" : colors.mutedForeground }]}>
          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { t } = useTranslation();
  const { isSignedIn, userId } = useAuth();
  const { connected, messages: liveMessages, joinRoom, sendMessage } = useSocket();
  const [text, setText] = useState("");
  const headerTop = Platform.OS === "web" ? 67 : insets.top;

  const historyQuery = useGetChatMessages({ room: ROOM, limit: 50 });
  const history: ChatMsg[] = (historyQuery.data ?? []).map((m) => ({
    id: m.id,
    displayName: m.displayName,
    content: m.content,
    emoji: m.emoji ?? null,
    createdAt: m.createdAt,
    userId: m.userId ?? null,
  }));

  const allMessages: ChatMsg[] = [
    ...history,
    ...liveMessages
      .filter((m) => !history.find((h) => h.id === m.id))
      .map((m) => ({
        id: m.id,
        displayName: m.displayName,
        content: m.content,
        emoji: m.emoji ?? null,
        createdAt: m.createdAt,
        userId: m.userId ?? null,
      })),
  ];

  useEffect(() => {
    joinRoom(ROOM);
  }, [joinRoom]);

  const handleSend = () => {
    const content = text.trim();
    if (!content || !isSignedIn) return;
    sendMessage(ROOM, content);
    setText("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: headerTop + 12, borderBottomColor: colors.border, backgroundColor: colors.background },
        ]}
      >
        <Pressable testID="back-button" onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>{t("chat.title")}</Text>
        <View style={styles.statusDot}>
          <View style={[styles.dot, { backgroundColor: connected ? colors.primary : colors.mutedForeground }]} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <FlatList
          data={[...allMessages].reverse()}
          keyExtractor={(item) => String(item.id)}
          inverted
          renderItem={({ item }) => (
            <Bubble msg={item} isMe={item.userId === userId} colors={colors} />
          )}
          scrollEnabled={!!(allMessages.length > 0)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 12, gap: 6 }}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
        />

        <View
          style={[
            styles.inputBar,
            {
              borderTopColor: colors.border,
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 8),
            },
          ]}
        >
          {!isSignedIn ? (
            <Text style={[styles.loginHint, { color: colors.mutedForeground }]}>{t("chat.login")}</Text>
          ) : (
            <>
              <TextInput
                testID="chat-input"
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.muted,
                    color: colors.foreground,
                    borderRadius: colors.radius,
                  },
                ]}
                placeholder={t("chat.placeholder")}
                placeholderTextColor={colors.mutedForeground}
                value={text}
                onChangeText={setText}
                onSubmitEditing={handleSend}
                returnKeyType="send"
                multiline={false}
              />
              <Pressable
                testID="send-button"
                style={({ pressed }) => [
                  styles.sendBtn,
                  {
                    backgroundColor: text.trim() ? colors.primary : colors.muted,
                    borderRadius: colors.radius,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
                onPress={handleSend}
                disabled={!text.trim()}
              >
                <Ionicons
                  name="send"
                  size={18}
                  color={text.trim() ? colors.primaryForeground : colors.mutedForeground}
                />
              </Pressable>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  statusDot: {
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  bubbleRow: {
    alignItems: "flex-start",
  },
  bubbleRowMe: {
    alignItems: "flex-end",
  },
  bubble: {
    maxWidth: "80%",
    padding: 10,
    borderWidth: 1,
    gap: 2,
  },
  bubbleName: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  bubbleText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  bubbleTime: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
    alignSelf: "flex-end",
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  sendBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  loginHint: {
    flex: 1,
    textAlign: "center",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    paddingVertical: 12,
  },
});
