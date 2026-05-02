# Requirements Document

## Introduction

Данный документ описывает требования к мессенджеру, вдохновлённому Telegram, с поддержкой платформ Web (Next.js), Android, iOS и Desktop. Продукт ориентирован на безопасное, быстрое и масштабируемое общение с уникальными возможностями, выходящими за рамки стандартного функционала Telegram. Стек фронтенда: Next.js + Tailwind CSS для Web; нативные/кроссплатформенные решения для мобильных и десктопных платформ будут определены на этапе Technical Design.

---

## Glossary

- **User** — зарегистрированный пользователь системы.
- **Guest** — незарегистрированный посетитель, имеющий доступ только к публичным каналам.
- **Auth_Service** — сервис аутентификации и авторизации.
- **Messenger** — основное приложение мессенджера.
- **Chat** — приватный диалог между двумя пользователями.
- **Group** — групповой чат с ограниченным числом участников (до 200 000).
- **Channel** — односторонний канал вещания; только администраторы публикуют сообщения.
- **Supergroup** — группа с расширенными возможностями администрирования (до 200 000 участников).
- **Message** — единица контента, отправляемая в Chat, Group или Channel.
- **Media** — медиафайлы: изображения, видео, аудио, документы, стикеры, GIF.
- **Notification_Service** — сервис push- и in-app-уведомлений.
- **Encryption_Layer** — слой сквозного шифрования (E2EE).
- **Bot** — автоматизированный аккаунт, взаимодействующий с пользователями через Bot_API.
- **Bot_API** — API для создания и управления ботами.
- **Story** — временный контент (фото/видео), исчезающий через 24 часа.
- **Space** — уникальная функция: тематическое пространство, объединяющее каналы, группы и ботов вокруг одной темы.
- **Reaction** — эмодзи-реакция на сообщение.
- **Thread** — ветка обсуждения внутри сообщения группы или канала.
- **Poll** — опрос, встроенный в сообщение.
- **Scheduled_Message** — сообщение, запланированное к отправке в определённое время.
- **Platform** — одна из поддерживаемых платформ: Web, Android, iOS, Desktop.
- **Session** — активная авторизованная сессия пользователя на конкретном устройстве.
- **CDN** — сеть доставки контента для медиафайлов.
- **MTProto** — протокол передачи данных (или его аналог), обеспечивающий шифрование и скорость.
- **Sync_Service** — сервис синхронизации состояния между устройствами.
- **Search_Service** — сервис полнотекстового поиска по сообщениям, пользователям и каналам.
- **AI_Assistant** — встроенный ИИ-ассистент для обработки запросов пользователя.
- **Translator** — встроенный сервис перевода сообщений.
- **Moderator** — пользователь с правами модерации в Group или Channel.
- **Admin** — пользователь с полными правами управления Group или Channel.

---

## Requirements

---

### Requirement 1: Регистрация и аутентификация

**User Story:** As a Guest, I want to register and log in using my phone number or email, so that I can access the messenger securely.

#### Acceptance Criteria

1. WHEN a Guest submits a valid phone number, THE Auth_Service SHALL send a one-time password (OTP) via SMS within 30 seconds.
2. WHEN a Guest submits a valid email address, THE Auth_Service SHALL send a verification link to that email within 60 seconds.
3. WHEN a Guest submits a correct OTP or clicks a valid verification link, THE Auth_Service SHALL create a new User account and issue a Session token.
4. IF a Guest submits an incorrect OTP three consecutive times, THEN THE Auth_Service SHALL lock the OTP entry for 10 minutes and notify the Guest.
5. WHEN a User enables two-factor authentication (2FA), THE Auth_Service SHALL require a 2FA code on each new Session creation.
6. THE Auth_Service SHALL support OAuth 2.0 login via Google and Apple accounts.
7. WHEN a User logs out, THE Auth_Service SHALL invalidate the current Session token within 1 second.
8. WHEN a User requests account deletion, THE Auth_Service SHALL permanently delete all User data within 30 days in compliance with GDPR.

---

### Requirement 2: Управление профилем

**User Story:** As a User, I want to manage my profile information, so that other users can identify and contact me.

#### Acceptance Criteria

1. THE Messenger SHALL allow a User to set a unique username (3–32 characters, alphanumeric and underscores).
2. THE Messenger SHALL allow a User to upload a profile photo with a maximum size of 10 MB in JPEG, PNG, or WebP format.
3. THE Messenger SHALL allow a User to set a bio of up to 255 characters.
4. WHEN a User changes the username, THE Messenger SHALL verify uniqueness and confirm the change within 2 seconds.
5. THE Messenger SHALL allow a User to configure privacy settings: who can see the phone number (Everyone / Contacts / Nobody), last seen status, and profile photo.
6. WHEN a User sets last seen to "Nobody", THE Messenger SHALL display "last seen recently" to other users instead of the exact timestamp.

---

### Requirement 3: Приватные чаты (Chat)

**User Story:** As a User, I want to send and receive messages in private chats, so that I can communicate one-on-one with other users.

#### Acceptance Criteria

1. WHEN a User sends a Message in a Chat, THE Messenger SHALL deliver the Message to the recipient within 500 ms under normal network conditions.
2. THE Messenger SHALL display delivery status for each Message: Sent (✓), Delivered (✓✓), and Read (✓✓ highlighted).
3. WHEN a User edits a Message within 48 hours of sending, THE Messenger SHALL update the Message content and mark it as "edited" for both participants.
4. WHEN a User deletes a Message, THE Messenger SHALL remove the Message from both participants' views within 1 second.
5. THE Messenger SHALL support message forwarding from any Chat, Group, or Channel to any Chat, Group, or Channel.
6. THE Messenger SHALL support replying to a specific Message, displaying the original Message as a quote.
7. WHEN a User pins a Message in a Chat, THE Messenger SHALL display the pinned Message at the top of the Chat for both participants.
8. THE Encryption_Layer SHALL apply end-to-end encryption (E2EE) to all messages in "Secret Chat" mode using the Signal Protocol.
9. WHILE a Secret Chat is active, THE Encryption_Layer SHALL prevent message forwarding and screenshots (where platform APIs allow).
10. WHERE a User enables self-destruct timer in a Secret Chat, THE Messenger SHALL delete the Message after the specified duration (1 second to 1 week) on both devices.

---

### Requirement 4: Группы (Group / Supergroup)

**User Story:** As a User, I want to create and participate in group chats, so that I can communicate with multiple people simultaneously.

#### Acceptance Criteria

1. THE Messenger SHALL allow a User to create a Group with up to 200 000 members.
2. WHEN a User is added to a Group, THE Messenger SHALL notify the User and display the Group in the chat list within 2 seconds.
3. THE Messenger SHALL support role-based access control in Groups: Owner, Admin, Moderator, and Member.
4. WHEN an Admin grants Moderator rights to a Member, THE Messenger SHALL apply the new permissions within 1 second.
5. THE Messenger SHALL allow Admins to configure granular permissions per role: send messages, send media, add members, pin messages, delete messages of others.
6. THE Messenger SHALL support Threads within Group messages, allowing Members to reply in a dedicated thread without cluttering the main chat.
7. WHEN a Group reaches 200 members, THE Messenger SHALL automatically offer the Owner to upgrade to Supergroup with extended features.
8. THE Messenger SHALL allow Admins to set a slow mode interval (0, 10s, 30s, 1m, 5m, 15m, 1h) to limit message frequency per Member.
9. IF a Member sends a message containing content flagged by the automated moderation filter, THEN THE Messenger SHALL hold the message for Moderator review before delivery.
10. THE Messenger SHALL support anonymous posting for Admins in Groups, hiding the Admin's personal identity behind the Group name.

---

### Requirement 5: Каналы (Channel)

**User Story:** As a User, I want to create and subscribe to channels, so that I can broadcast content to a large audience.

#### Acceptance Criteria

1. THE Messenger SHALL allow a User to create a public or private Channel with unlimited subscribers.
2. WHEN a User subscribes to a public Channel, THE Messenger SHALL add the Channel to the User's chat list within 1 second.
3. THE Messenger SHALL restrict message posting in Channels to Admins only, unless the Admin explicitly grants posting rights to specific Members.
4. THE Messenger SHALL display the view count for each Message in a Channel.
5. THE Messenger SHALL allow Admins to enable a Comments section (linked Group) for Channel posts, allowing subscribers to discuss posts.
6. WHEN an Admin schedules a Message in a Channel, THE Messenger SHALL publish the Message at the specified time with a tolerance of ±5 seconds.
7. THE Messenger SHALL support Channel statistics: subscriber growth, post reach, engagement rate, and top posts — updated every 24 hours.
8. THE Messenger SHALL allow Admins to add up to 50 co-admins to a Channel with configurable permissions.

---

### Requirement 6: Медиафайлы (Media)

**User Story:** As a User, I want to send and receive various types of media, so that I can share rich content with others.

#### Acceptance Criteria

1. THE Messenger SHALL support sending images (JPEG, PNG, WebP, HEIC) up to 10 MB per file.
2. THE Messenger SHALL support sending videos (MP4, MOV, AVI) up to 2 GB per file with streaming playback.
3. THE Messenger SHALL support sending audio messages (voice notes) up to 60 minutes in duration.
4. THE Messenger SHALL support sending documents of any format up to 2 GB per file.
5. WHEN a User sends an image, THE Messenger SHALL generate a compressed preview within 2 seconds and deliver the full-resolution file via CDN.
6. THE Messenger SHALL support animated sticker packs in TGS (Lottie-based) and WebP formats.
7. THE Messenger SHALL allow Users to create and share custom sticker packs of up to 120 stickers.
8. WHEN a User sends a URL, THE Messenger SHALL generate a link preview (title, description, thumbnail) within 3 seconds.
9. THE Messenger SHALL support sending multiple media files (up to 10) as a grouped album in a single message.
10. WHERE a User enables auto-download settings, THE Messenger SHALL automatically download media matching the configured criteria (type, size, network type).
11. THE CDN SHALL serve media files with a latency of under 200 ms for 95% of requests globally.

---

### Requirement 7: Голосовые и видеозвонки

**User Story:** As a User, I want to make voice and video calls, so that I can communicate in real time beyond text.

#### Acceptance Criteria

1. THE Messenger SHALL support one-on-one voice calls with end-to-end encryption using DTLS-SRTP.
2. THE Messenger SHALL support one-on-one video calls at up to 1080p resolution, adapting quality based on available bandwidth.
3. THE Messenger SHALL support group voice calls (Voice Chats) in Groups and Channels with up to 1 000 simultaneous participants.
4. WHEN a User initiates a call, THE Messenger SHALL establish the connection within 3 seconds under normal network conditions.
5. THE Messenger SHALL support screen sharing during video calls on all Platforms.
6. WHEN a User receives an incoming call while the app is in the background, THE Notification_Service SHALL display a full-screen incoming call notification within 2 seconds.
7. THE Messenger SHALL support noise cancellation for voice calls using on-device audio processing.
8. IF the network connection drops during a call, THEN THE Messenger SHALL attempt to reconnect automatically for up to 30 seconds before terminating the call.

---

### Requirement 8: Уведомления (Notifications)

**User Story:** As a User, I want to receive timely notifications about new messages and events, so that I stay informed without constantly checking the app.

#### Acceptance Criteria

1. WHEN a User receives a new Message in a Chat, Group, or Channel, THE Notification_Service SHALL deliver a push notification within 5 seconds.
2. THE Messenger SHALL allow a User to configure notification settings per Chat, Group, or Channel: All Messages, Mentions Only, or Muted.
3. WHEN a User mutes a Chat for a specified duration, THE Notification_Service SHALL suppress notifications for that Chat until the mute period expires.
4. THE Messenger SHALL support notification badges showing the count of unread messages on the app icon on all Platforms.
5. WHERE a Platform supports notification grouping, THE Notification_Service SHALL group notifications from the same Chat into a single notification thread.
6. THE Messenger SHALL allow a User to set a Do Not Disturb (DND) schedule, during which THE Notification_Service SHALL suppress all notifications except calls from contacts.

---

### Requirement 9: Поиск (Search)

**User Story:** As a User, I want to search for messages, users, and channels, so that I can quickly find relevant content.

#### Acceptance Criteria

1. WHEN a User submits a search query of at least 2 characters, THE Search_Service SHALL return results within 1 second.
2. THE Search_Service SHALL support full-text search across all messages in Chats and Groups the User is a member of.
3. THE Search_Service SHALL support filtering search results by: date range, sender, media type, and chat/group/channel.
4. THE Search_Service SHALL support searching for public Channels and Groups by name or username.
5. THE Search_Service SHALL support searching for Users by username or phone number (subject to privacy settings).
6. WHEN a User searches within a specific Chat, THE Search_Service SHALL highlight matching terms in the results.

---

### Requirement 10: Боты (Bots)

**User Story:** As a Developer, I want to create bots using the Bot_API, so that I can automate interactions and build services within the messenger.

#### Acceptance Criteria

1. THE Bot_API SHALL provide HTTP-based endpoints for sending and receiving messages, managing inline keyboards, and handling file uploads.
2. THE Bot_API SHALL support webhook and long-polling modes for receiving updates.
3. WHEN a Bot sends a message via the Bot_API, THE Messenger SHALL deliver the message to the target Chat or Group within 500 ms.
4. THE Bot_API SHALL support inline mode, allowing Users to query a Bot from any Chat by typing `@botname query`.
5. THE Bot_API SHALL enforce rate limits of 30 messages per second per Bot and 20 messages per minute per Chat.
6. THE Messenger SHALL display a "Bot" badge on Bot profiles to distinguish them from human Users.
7. THE Bot_API SHALL support payment processing integration, allowing Bots to initiate and confirm payments within the Messenger.

---

### Requirement 11: Stories (Истории)

**User Story:** As a User, I want to post Stories that disappear after 24 hours, so that I can share ephemeral content with my contacts.

#### Acceptance Criteria

1. THE Messenger SHALL allow a User to post a Story containing a photo or video up to 60 seconds in duration.
2. WHEN a Story is posted, THE Messenger SHALL make it visible to the configured audience (All Contacts / Selected Contacts / Public) within 2 seconds.
3. WHEN 24 hours have elapsed since a Story was posted, THE Messenger SHALL automatically remove the Story from public view and archive it in the User's private Story archive.
4. THE Messenger SHALL display the list of Users who viewed a Story to the Story author.
5. THE Messenger SHALL allow Users to react to a Story with an emoji Reaction or reply with a direct Message.
6. THE Messenger SHALL allow a User to add interactive elements to a Story: polls, location tags, and mention links.

---

### Requirement 12: Spaces (Уникальная функция — Тематические пространства)

**User Story:** As a User, I want to create and join Spaces that group related channels, groups, and bots around a topic, so that I can organize my communities in one place.

#### Acceptance Criteria

1. THE Messenger SHALL allow a User to create a Space with a name (up to 64 characters), description (up to 512 characters), and cover image.
2. THE Messenger SHALL allow a Space Owner to add up to 50 Channels, 50 Groups, and 20 Bots to a Space.
3. WHEN a User joins a Space, THE Messenger SHALL display all Space Channels and Groups in a dedicated Space tab within the Messenger.
4. THE Messenger SHALL allow a Space to be public (discoverable via Search_Service) or private (invite-only).
5. WHEN a User is invited to a private Space, THE Messenger SHALL send an invitation notification within 5 seconds.
6. THE Messenger SHALL display a unified activity feed for a Space, aggregating recent posts from all Channels and Groups within the Space.
7. THE Messenger SHALL allow Space Admins to configure a Space-level role hierarchy that applies across all Groups within the Space.
8. WHEN a User leaves a Space, THE Messenger SHALL remove all Space Channels and Groups from the User's chat list within 1 second, unless the User is a direct member of those Channels or Groups.

---

### Requirement 13: AI-ассистент (Уникальная функция)

**User Story:** As a User, I want an integrated AI assistant, so that I can get help with tasks, summarize conversations, and generate content without leaving the messenger.

#### Acceptance Criteria

1. THE Messenger SHALL provide an AI_Assistant accessible from any Chat via a dedicated button or slash command `/ai`.
2. WHEN a User requests a conversation summary, THE AI_Assistant SHALL generate a summary of the last 100 messages within 5 seconds.
3. THE AI_Assistant SHALL support text generation, translation, grammar correction, and question answering in at least 30 languages.
4. WHEN a User sends a voice message, THE AI_Assistant SHALL provide an optional transcription within 10 seconds.
5. THE AI_Assistant SHALL operate in a privacy-preserving mode: message content sent to the AI_Assistant SHALL NOT be stored beyond the duration of the current session.
6. THE Messenger SHALL allow a User to disable the AI_Assistant entirely in privacy settings.

---

### Requirement 14: Встроенный переводчик (Уникальная функция)

**User Story:** As a User, I want messages to be automatically translated into my language, so that I can communicate with people who speak different languages.

#### Acceptance Criteria

1. WHEN a User enables auto-translation for a Chat, THE Translator SHALL translate all incoming Messages into the User's configured language within 1 second of delivery.
2. THE Translator SHALL support translation between at least 50 languages.
3. THE Messenger SHALL display the original Message alongside the translation, with an option to show only the translation.
4. WHEN a User taps a Message, THE Messenger SHALL offer a "Translate" option that invokes THE Translator on demand.
5. THE Translator SHALL indicate the detected source language for each translated Message.

---

### Requirement 15: Синхронизация между устройствами

**User Story:** As a User, I want my messages and settings to be synchronized across all my devices, so that I have a consistent experience regardless of which device I use.

#### Acceptance Criteria

1. WHEN a User reads a Message on one Platform, THE Sync_Service SHALL mark the Message as read on all other active Sessions within 2 seconds.
2. WHEN a User sends a Message from one Platform, THE Sync_Service SHALL deliver the Message to all other active Sessions of the same User within 1 second.
3. THE Messenger SHALL allow a User to manage active Sessions from the Settings screen, displaying device name, platform, and last active time.
4. WHEN a User terminates a Session from the Settings screen, THE Auth_Service SHALL invalidate that Session token within 1 second.
5. THE Sync_Service SHALL synchronize draft messages across all active Sessions in real time.
6. THE Messenger SHALL support up to 10 simultaneous active Sessions per User.

---

### Requirement 16: Мультиплатформенность

**User Story:** As a User, I want to use the messenger on Web, Android, iOS, and Desktop, so that I can communicate from any device.

#### Acceptance Criteria

1. THE Messenger SHALL provide a Web application built with Next.js and Tailwind CSS, supporting the latest two major versions of Chrome, Firefox, Safari, and Edge.
2. THE Messenger SHALL provide native Android and iOS applications supporting Android 10+ and iOS 15+.
3. THE Messenger SHALL provide Desktop applications for Windows 10+, macOS 12+, and Ubuntu 20.04+.
4. THE Messenger SHALL maintain feature parity across all Platforms for core features: messaging, media, calls, notifications, and search.
5. WHERE a Platform does not support a specific feature (e.g., screenshot prevention on Desktop), THE Messenger SHALL display an informational message explaining the limitation.
6. THE Messenger SHALL support offline mode on all Platforms: a User SHALL be able to read previously loaded messages without a network connection.
7. WHEN the network connection is restored after an offline period, THE Sync_Service SHALL synchronize all pending messages within 5 seconds.

---

### Requirement 17: Безопасность и конфиденциальность

**User Story:** As a User, I want my data and communications to be secure, so that I can trust the messenger with sensitive information.

#### Acceptance Criteria

1. THE Encryption_Layer SHALL encrypt all data in transit using TLS 1.3 or higher.
2. THE Encryption_Layer SHALL encrypt all data at rest using AES-256.
3. THE Messenger SHALL apply end-to-end encryption (E2EE) to Secret Chats using the Signal Protocol.
4. THE Auth_Service SHALL enforce password hashing using bcrypt with a minimum cost factor of 12.
5. THE Messenger SHALL conduct and publish the results of an independent security audit at least once per year.
6. THE Messenger SHALL comply with GDPR, CCPA, and applicable local data protection regulations.
7. IF a User account shows signs of compromise (login from a new country, multiple failed 2FA attempts), THEN THE Auth_Service SHALL send a security alert to the User's registered email within 60 seconds.
8. THE Messenger SHALL provide a transparency report detailing government data requests, published semi-annually.
9. THE Messenger SHALL allow a User to export all personal data in a machine-readable format (JSON) within 30 days of request.

---

### Requirement 18: Производительность

**User Story:** As a User, I want the messenger to be fast and responsive, so that I can communicate without delays.

#### Acceptance Criteria

1. THE Messenger SHALL load the chat list within 2 seconds on a 4G network connection (minimum 10 Mbps download).
2. THE Messenger SHALL render a Chat with the last 50 messages within 1 second of opening.
3. WHEN a User scrolls through message history, THE Messenger SHALL load the next 50 messages within 500 ms.
4. THE Messenger SHALL maintain a message delivery latency of under 500 ms for 99% of messages under normal server load.
5. THE Messenger SHALL support at least 10 000 000 concurrent active users without degradation of the above performance criteria.
6. THE Messenger SHALL achieve a Time to Interactive (TTI) of under 3 seconds on the Web Platform on a mid-range device with a 4G connection.

---

### Requirement 19: Масштабируемость и надёжность

**User Story:** As an Operator, I want the system to scale and remain available, so that users experience no downtime.

#### Acceptance Criteria

1. THE Messenger SHALL achieve a monthly uptime of 99.9% (maximum 43.8 minutes downtime per month).
2. THE Messenger SHALL support horizontal scaling of all stateless services without requiring downtime.
3. WHEN server load exceeds 80% capacity, THE Messenger SHALL automatically provision additional compute resources within 60 seconds.
4. THE Messenger SHALL replicate all user data across at least 3 geographically distributed data centers.
5. WHEN a data center becomes unavailable, THE Messenger SHALL failover to a healthy data center within 30 seconds with no data loss.
6. THE Messenger SHALL perform automated database backups every 6 hours, with a recovery point objective (RPO) of 6 hours and a recovery time objective (RTO) of 1 hour.

---

### Requirement 20: Доступность (Accessibility)

**User Story:** As a User with disabilities, I want the messenger to be accessible, so that I can use it regardless of my abilities.

#### Acceptance Criteria

1. THE Messenger SHALL comply with WCAG 2.1 Level AA on the Web Platform.
2. THE Messenger SHALL support screen readers (VoiceOver on iOS/macOS, TalkBack on Android, NVDA/JAWS on Windows) for all core features.
3. THE Messenger SHALL support dynamic font size scaling on all Platforms without breaking the layout.
4. THE Messenger SHALL provide sufficient color contrast (minimum ratio 4.5:1 for normal text) in both light and dark themes.
5. THE Messenger SHALL support keyboard-only navigation for all core features on the Web and Desktop Platforms.

---

## Correctness Properties (Property-Based Testing)

Данный раздел определяет свойства корректности для property-based тестирования ключевых компонентов системы.

### P1: Round-Trip — Сериализация/десериализация сообщений

**Компонент:** Message serializer / deserializer  
**Паттерн:** Round Trip  
**Свойство:** FOR ALL valid Message objects `m`, deserialize(serialize(m)) SHALL produce an object equivalent to `m`.  
**Обоснование:** Сериализаторы сложны и подвержены ошибкам; round-trip тест обязателен.

### P2: Round-Trip — Шифрование/дешифрование (E2EE)

**Компонент:** Encryption_Layer  
**Паттерн:** Round Trip  
**Свойство:** FOR ALL plaintext messages `p` and valid key pairs `(pub, priv)`, decrypt(priv, encrypt(pub, p)) SHALL equal `p`.  
**Обоснование:** Корректность E2EE критична; любая ошибка приводит к потере данных или уязвимости.

### P3: Инвариант — Порядок сообщений

**Компонент:** Messenger (Chat / Group)  
**Паттерн:** Invariant  
**Свойство:** FOR ALL sequences of Messages delivered to a Chat, the sequence number of each Message SHALL be strictly greater than the sequence number of the preceding Message (monotonically increasing).  
**Обоснование:** Нарушение порядка сообщений разрушает пользовательский опыт.

### P4: Идемпотентность — Прочтение сообщения

**Компонент:** Sync_Service  
**Паттерн:** Idempotence  
**Свойство:** FOR ALL Messages `m` and Sessions `s`, marking `m` as read from `s` multiple times SHALL produce the same final read state as marking it read once.  
**Обоснование:** Сетевые повторы не должны изменять состояние прочтения.

### P5: Метаморфное свойство — Поиск

**Компонент:** Search_Service  
**Паттерн:** Metamorphic  
**Свойство:** FOR ALL queries `q1` and `q2` where `q1` is a prefix of `q2`, the result set of `q2` SHALL be a subset of or equal to the result set of `q1` (more specific query returns fewer or equal results).  
**Обоснование:** Уточнение запроса не должно расширять результаты.

### P6: Инвариант — Счётчик непрочитанных сообщений

**Компонент:** Messenger  
**Паттерн:** Invariant  
**Свойство:** FOR ALL Chats `c` and Users `u`, the unread message count for `u` in `c` SHALL equal the count of Messages in `c` with a timestamp after `u`'s last read timestamp.  
**Обоснование:** Несоответствие счётчика и реального состояния — распространённый баг.

### P7: Round-Trip — Медиафайлы (загрузка/скачивание)

**Компонент:** CDN / Media upload-download pipeline  
**Паттерн:** Round Trip  
**Свойство:** FOR ALL binary files `f` uploaded by a User, the file downloaded via CDN SHALL be byte-for-byte identical to `f`.  
**Обоснование:** Повреждение файлов при передаче недопустимо.

### P8: Инвариант — Права доступа в группах

**Компонент:** Messenger (Group role system)  
**Паттерн:** Invariant  
**Свойство:** FOR ALL Groups `g`, the set of permissions granted to a Member role SHALL always be a subset of the permissions granted to the Moderator role, which SHALL always be a subset of the permissions granted to the Admin role.  
**Обоснование:** Нарушение иерархии прав — критическая уязвимость безопасности.

### P9: Ошибочные условия — Валидация входных данных Bot_API

**Компонент:** Bot_API  
**Паттерн:** Error Conditions  
**Свойство:** FOR ALL API requests with invalid parameters (missing required fields, out-of-range values, malformed JSON), THE Bot_API SHALL return a 4xx HTTP status code with a descriptive error message and SHALL NOT modify any system state.  
**Обоснование:** Некорректные запросы не должны приводить к частичным изменениям состояния.

### P10: Confluence — Синхронизация состояния между устройствами

**Компонент:** Sync_Service  
**Паттерн:** Confluence  
**Свойство:** FOR ALL sequences of state-changing operations (send, delete, edit, read) applied in any order across multiple Sessions of the same User, the final state SHALL converge to the same result regardless of the order of application.  
**Обоснование:** Конечная согласованность (eventual consistency) обязательна для мультиустройственного мессенджера.

---

### Requirement 21: Визуальный дизайн — Тема «Глубокий космос»

**User Story:** As a User, I want the messenger to have a unique deep space visual theme, so that the interface feels immersive and visually distinctive.

#### Acceptance Criteria

1. THE Messenger SHALL apply a "Deep Space" dark theme as the default visual style on the Web Platform (Next.js + Tailwind CSS).

2. **Фон приложения:** THE Messenger SHALL render the application background as a deep space scene with deep dark navy/black base (`#0a0a1a` to `#0d0d2b`) and layered purple nebula effects using radial gradients (`#2d1b69`, `#1a0a3d`, `#4a1a8a` at low opacity 10–25%), creating a sense of depth without distracting from content.

3. **Пузыри сообщений — входящие:** THE Messenger SHALL render incoming message bubbles with a dark navy semi-transparent background (`rgba(15, 20, 60, 0.75)`), a frosted glass (backdrop-filter: blur 12px) effect, and a subtle border (`rgba(100, 120, 255, 0.15)`).

4. **Пузыри сообщений — исходящие:** THE Messenger SHALL render outgoing message bubbles with a dark blue semi-transparent background (`rgba(20, 30, 80, 0.80)`), the same frosted glass effect, and a slightly brighter border (`rgba(120, 140, 255, 0.25)`).

5. **Основной текст:** THE Messenger SHALL render all primary text (message content, usernames, titles) in pure white (`#ffffff`) with a font weight of 400–500 to ensure maximum readability against the dark background.

6. **Вторичный текст:** THE Messenger SHALL render secondary text (timestamps, subtitles, placeholders) in a muted white (`rgba(255, 255, 255, 0.55)`).

7. **Иконки и галочки статуса:** THE Messenger SHALL render all UI icons (navigation, actions) and message delivery status checkmarks (✓, ✓✓) in neon cyan (`#00d4ff` / `#00e5ff`), with a subtle glow effect (`text-shadow: 0 0 8px rgba(0, 212, 255, 0.6)`) on active/highlighted states.

8. **Акцентный цвет:** THE Messenger SHALL use neon cyan (`#00d4ff`) as the primary accent color for interactive elements: buttons, links, active tab indicators, and focus outlines.

9. **Боковая панель (список чатов):** THE Messenger SHALL render the chat list sidebar with a background of `rgba(8, 10, 30, 0.90)` and a right border of `rgba(100, 120, 255, 0.10)`, maintaining the space aesthetic while separating it from the chat area.

10. **Эффект матового стекла (Glassmorphism):** THE Messenger SHALL apply `backdrop-filter: blur(12px) saturate(180%)` to all floating UI elements: modals, dropdowns, tooltips, and message bubbles, creating a consistent frosted glass appearance.

11. **Анимации:** THE Messenger SHALL animate message bubble appearance with a subtle fade-in and upward translate (duration 150ms, ease-out) to reinforce the immersive feel without impacting performance.

12. WHEN a User switches to light mode (if offered), THE Messenger SHALL revert to a standard light theme, preserving the neon cyan accent color as a brand identifier.

13. THE Messenger SHALL ensure that the Deep Space theme meets WCAG 2.1 Level AA contrast requirements: pure white text on the dark bubble backgrounds SHALL achieve a contrast ratio of at least 4.5:1.

14. THE Messenger SHALL implement the Deep Space theme using Tailwind CSS custom theme configuration (`tailwind.config.js`) with a defined color palette, ensuring consistency across all components.
