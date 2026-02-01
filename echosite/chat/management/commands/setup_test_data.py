from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from chat.models import Chat, Message
from django.db import connection
import uuid
from datetime import datetime, timedelta


class Command(BaseCommand):
    help = 'Setup test data - creates tables if needed and sample data'

    def handle(self, *args, **options):
        self.stdout.write('Setting up test data...')

        # Create tables if they don't exist using raw SQL
        with connection.cursor() as cursor:
            self.stdout.write('Checking database tables...')
            
            # Check if chat_chat table exists
            cursor.execute("""
                SELECT name FROM sqlite_master 
                WHERE type='table' AND name='chat_chat'
            """)
            chat_table_exists = cursor.fetchone()
            
            if not chat_table_exists:
                # Create chat_chat table
                cursor.execute("""
                    CREATE TABLE "chat_chat" (
                        "id" varchar(100) NOT NULL PRIMARY KEY,
                        "type" varchar(10) NOT NULL,
                        "name" varchar(255) NOT NULL,
                        "created_at" datetime NOT NULL,
                        "updated_at" datetime NOT NULL,
                        "profile_url" varchar(200) NULL
                    )
                """)
                # Create chat_chat_members table
                cursor.execute("""
                    CREATE TABLE "chat_chat_members" (
                        "id" integer NOT NULL PRIMARY KEY AUTOINCREMENT,
                        "chat_id" varchar(100) NOT NULL REFERENCES "chat_chat" ("id") ON DELETE CASCADE,
                        "user_id" integer NOT NULL REFERENCES "auth_user" ("id") ON DELETE CASCADE
                    )
                """)
                self.stdout.write('Created chat_chat table')
            
            # Check and fix chat_message table (always check, not just when chat_chat doesn't exist)
            cursor.execute("""
                SELECT name FROM sqlite_master 
                WHERE type='table' AND name='chat_message'
            """)
            message_table_exists = cursor.fetchone()
            
            if message_table_exists:
                # Check if chat_id column exists
                cursor.execute("PRAGMA table_info(chat_message)")
                columns = [row[1] for row in cursor.fetchall()]
                if 'chat_id' not in columns:
                    # Drop old table and indexes
                    cursor.execute("DROP TABLE chat_message")
                    self.stdout.write('Dropped old chat_message table')
                    message_table_exists = False
            
            if not message_table_exists:
                # Create chat_message table
                cursor.execute("""
                    CREATE TABLE "chat_message" (
                        "id" varchar(100) NOT NULL PRIMARY KEY,
                        "content" text NOT NULL,
                        "message_type" varchar(10) NOT NULL DEFAULT 'text',
                        "image" varchar(100) NULL,
                        "voice" varchar(100) NULL,
                        "voice_duration" integer NOT NULL DEFAULT 0,
                        "created_at" datetime NOT NULL,
                        "seen" bool NOT NULL DEFAULT 0,
                        "delivered" bool NOT NULL DEFAULT 0,
                        "chat_id" varchar(100) NOT NULL REFERENCES "chat_chat" ("id") ON DELETE CASCADE,
                        "user_id" integer NOT NULL REFERENCES "auth_user" ("id") ON DELETE CASCADE
                    )
                """)
                # Create index
                cursor.execute("""
                    CREATE INDEX "chat_messag_chat_id_0c7b25_idx" ON "chat_message" ("chat_id", "created_at")
                """)
                self.stdout.write('Created chat_message table')
            
            # Create chat_chatmember table
            cursor.execute("""
                SELECT name FROM sqlite_master 
                WHERE type='table' AND name='chat_chatmember'
            """)
            if not cursor.fetchone():
                cursor.execute("""
                    CREATE TABLE "chat_chatmember" (
                        "id" integer NOT NULL PRIMARY KEY AUTOINCREMENT,
                        "joined_at" datetime NOT NULL,
                        "last_seen" datetime NULL,
                        "chat_id" varchar(100) NOT NULL REFERENCES "chat_chat" ("id") ON DELETE CASCADE,
                        "user_id" integer NOT NULL REFERENCES "auth_user" ("id") ON DELETE CASCADE,
                        UNIQUE ("chat_id", "user_id")
                    )
                """)
            
            # Mark migration as applied
            cursor.execute("""
                SELECT * FROM django_migrations WHERE app='chat' AND name='0001_initial'
            """)
            if not cursor.fetchone():
                cursor.execute("""
                    INSERT INTO django_migrations (app, name, applied)
                    VALUES ('chat', '0001_initial', datetime('now'))
                """)
            
            self.stdout.write(self.style.SUCCESS('Database tables ready!'))

        # Create users
        user1, created = User.objects.get_or_create(
            username='alice',
            defaults={
                'email': 'alice@example.com',
                'first_name': 'Alice',
                'last_name': 'Smith'
            }
        )
        if created:
            user1.set_password('alice123')
            user1.save()
            self.stdout.write(self.style.SUCCESS(f'Created user: {user1.username}'))
        else:
            self.stdout.write(f'User {user1.username} already exists')

        user2, created = User.objects.get_or_create(
            username='bob',
            defaults={
                'email': 'bob@example.com',
                'first_name': 'Bob',
                'last_name': 'Johnson'
            }
        )
        if created:
            user2.set_password('bob123')
            user2.save()
            self.stdout.write(self.style.SUCCESS(f'Created user: {user2.username}'))
        else:
            self.stdout.write(f'User {user2.username} already exists')

        user3, created = User.objects.get_or_create(
            username='charlie',
            defaults={
                'email': 'charlie@example.com',
                'first_name': 'Charlie',
                'last_name': 'Brown'
            }
        )
        if created:
            user3.set_password('charlie123')
            user3.save()
            self.stdout.write(self.style.SUCCESS(f'Created user: {user3.username}'))
        else:
            self.stdout.write(f'User {user3.username} already exists')

        # Create private chat between alice and bob
        private_chat_id = f"private_{user1.id}_{user2.id}"
        try:
            private_chat = Chat.objects.get(id=private_chat_id)
            self.stdout.write(f'Private chat already exists')
        except Chat.DoesNotExist:
            private_chat = Chat.objects.create(
                id=private_chat_id,
                type='private',
                name=user2.get_full_name() or user2.username,
            )
            private_chat.members.add(user1, user2)
            self.stdout.write(self.style.SUCCESS(f'Created private chat: {private_chat.name}'))

        # Create group chat
        try:
            group_chat = Chat.objects.get(id='group_friends')
            self.stdout.write(f'Group chat already exists')
        except Chat.DoesNotExist:
            group_chat = Chat.objects.create(
                id='group_friends',
                type='group',
                name='Friends Group',
            )
            group_chat.members.add(user1, user2, user3)
            self.stdout.write(self.style.SUCCESS(f'Created group chat: {group_chat.name}'))

        # Create messages in private chat (only if they don't exist)
        messages_count = Message.objects.filter(chat=private_chat).count()
        if messages_count == 0:
            messages_data = [
                {'user': user1, 'content': 'Hello Bob!', 'hours_ago': 2},
                {'user': user2, 'content': 'Hi Alice! How are you?', 'hours_ago': 1.8},
                {'user': user1, 'content': 'I\'m doing great, thanks!', 'hours_ago': 1.5},
                {'user': user2, 'content': 'That\'s awesome!', 'hours_ago': 1.2},
            ]

            for msg_data in messages_data:
                Message.objects.create(
                    id=str(uuid.uuid4()),
                    chat=private_chat,
                    user=msg_data['user'],
                    content=msg_data['content'],
                    message_type='text',
                    created_at=datetime.now() - timedelta(hours=msg_data['hours_ago']),
                    delivered=True,
                    seen=True,
                )
            self.stdout.write(self.style.SUCCESS(f'Created {len(messages_data)} messages in private chat'))
        else:
            self.stdout.write(f'Private chat already has {messages_count} messages')

        # Create messages in group chat (only if they don't exist)
        group_messages_count = Message.objects.filter(chat=group_chat).count()
        if group_messages_count == 0:
            group_messages_data = [
                {'user': user1, 'content': 'Hey everyone!', 'hours_ago': 3},
                {'user': user2, 'content': 'Hello!', 'hours_ago': 2.8},
                {'user': user3, 'content': 'What\'s up?', 'hours_ago': 2.5},
                {'user': user1, 'content': 'Just checking in!', 'hours_ago': 2.2},
            ]

            for msg_data in group_messages_data:
                Message.objects.create(
                    id=str(uuid.uuid4()),
                    chat=group_chat,
                    user=msg_data['user'],
                    content=msg_data['content'],
                    message_type='text',
                    created_at=datetime.now() - timedelta(hours=msg_data['hours_ago']),
                    delivered=True,
                    seen=True,
                )
            self.stdout.write(self.style.SUCCESS(f'Created {len(group_messages_data)} messages in group chat'))
        else:
            self.stdout.write(f'Group chat already has {group_messages_count} messages')

        self.stdout.write(self.style.SUCCESS('\nTest data setup complete!'))
        self.stdout.write('\nTest users:')
        self.stdout.write(f'  - alice / alice123')
        self.stdout.write(f'  - bob / bob123')
        self.stdout.write(f'  - charlie / charlie123')
