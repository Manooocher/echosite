from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from chat.models import Chat, Message
import uuid
from datetime import datetime, timedelta


class Command(BaseCommand):
    help = 'Create sample data for testing (users, chats, messages)'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample data...')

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
        private_chat, created = Chat.objects.get_or_create(
            id=private_chat_id,
            defaults={
                'type': 'private',
                'name': user2.get_full_name() or user2.username,
            }
        )
        if created:
            private_chat.members.add(user1, user2)
            self.stdout.write(self.style.SUCCESS(f'Created private chat: {private_chat.name}'))
        else:
            self.stdout.write(f'Private chat already exists')

        # Create group chat
        group_chat, created = Chat.objects.get_or_create(
            id='group_friends',
            defaults={
                'type': 'group',
                'name': 'Friends Group',
            }
        )
        if created:
            group_chat.members.add(user1, user2, user3)
            self.stdout.write(self.style.SUCCESS(f'Created group chat: {group_chat.name}'))
        else:
            self.stdout.write(f'Group chat already exists')

        # Create messages in private chat
        messages_data = [
            {'user': user1, 'content': 'Hello Bob!', 'hours_ago': 2},
            {'user': user2, 'content': 'Hi Alice! How are you?', 'hours_ago': 1.8},
            {'user': user1, 'content': 'I\'m doing great, thanks!', 'hours_ago': 1.5},
            {'user': user2, 'content': 'That\'s awesome!', 'hours_ago': 1.2},
        ]

        for msg_data in messages_data:
            message, created = Message.objects.get_or_create(
                id=str(uuid.uuid4()),
                defaults={
                    'chat': private_chat,
                    'user': msg_data['user'],
                    'content': msg_data['content'],
                    'message_type': 'text',
                    'created_at': datetime.now() - timedelta(hours=msg_data['hours_ago']),
                    'delivered': True,
                    'seen': True,
                }
            )
            if created:
                self.stdout.write(f'Created message: {msg_data["content"][:30]}')

        # Create messages in group chat
        group_messages_data = [
            {'user': user1, 'content': 'Hey everyone!', 'hours_ago': 3},
            {'user': user2, 'content': 'Hello!', 'hours_ago': 2.8},
            {'user': user3, 'content': 'What\'s up?', 'hours_ago': 2.5},
            {'user': user1, 'content': 'Just checking in!', 'hours_ago': 2.2},
        ]

        for msg_data in group_messages_data:
            message, created = Message.objects.get_or_create(
                id=str(uuid.uuid4()),
                defaults={
                    'chat': group_chat,
                    'user': msg_data['user'],
                    'content': msg_data['content'],
                    'message_type': 'text',
                    'created_at': datetime.now() - timedelta(hours=msg_data['hours_ago']),
                    'delivered': True,
                    'seen': True,
                }
            )
            if created:
                self.stdout.write(f'Created group message: {msg_data["content"][:30]}')

        self.stdout.write(self.style.SUCCESS('\nSample data created successfully!'))
        self.stdout.write('\nTest users:')
        self.stdout.write(f'  - alice / alice123')
        self.stdout.write(f'  - bob / bob123')
        self.stdout.write(f'  - charlie / charlie123')
