import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from .models import Chat, Message
import uuid

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        
        if not self.user.is_authenticated:
            await self.close()
            return
        
        self.chat_id = self.scope['url_route']['kwargs']['chat_id']
        self.chat_group_name = f"chat_{self.chat_id}"
        
        # check that user is member of chat
        is_member = await self.is_chat_member(self.chat_id, self.user)
        if not is_member:
            await self.close()
            return
        
        # Join room group
        await self.channel_layer.group_add(
            self.chat_group_name,
            self.channel_name
        )
        
        await self.accept()
    
    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.chat_group_name,
            self.channel_name
        )
    
    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            message_type = data.get('type', 'text')
            content = data.get('content', '')
            
            # creating message in database
            message = await self.save_message(
                chat_id=self.chat_id,
                user=self.user,
                content=content,
                message_type=message_type,
                image_url=data.get('image_url'),
                voice_url=data.get('voice_url'),
                voice_duration=data.get('voice_duration', 0)
            )
            
            # Broadcast message to all members
            await self.channel_layer.group_send(
                self.chat_group_name,
                {
                    'type': 'chat_message',
                    'message': {
                        'id': message['id'],
                        'username': self.user.username,
                        'user_id': self.user.id,
                        'content': message['content'],
                        'message_type': message['message_type'],
                        'image_url': message.get('image_url'),
                        'voice_url': message.get('voice_url'),
                        'voice_duration': message.get('voice_duration'),
                        'timestamp': message['created_at'],
                        'seen': False,
                        'delivered': True,
                    }
                }
            )
        except Exception as e:
            await self.send(text_data=json.dumps({
                'error': str(e)
            }))
    
    async def chat_message(self, event):
        """sending message to WebSocket"""
        await self.send(text_data=json.dumps({
            'type': 'message',
            'data': event['message']
        }))
    
    @database_sync_to_async
    def is_chat_member(self, chat_id, user):
        """checking if user is a member of chat"""
        try:
            chat = Chat.objects.get(id=chat_id)
            return user in chat.members.all()
        except Chat.DoesNotExist:
            return False
    
    @database_sync_to_async
    def save_message(self, chat_id, user, content, message_type='text', 
                     image_url=None, voice_url=None, voice_duration=0):
        """saving message in database"""
        try:
            chat = Chat.objects.get(id=chat_id)
            message = Message.objects.create(
                id=str(uuid.uuid4()),
                chat=chat,
                user=user,
                content=content,
                message_type=message_type,
                voice_duration=voice_duration,
                delivered=True
            )
            
            # if image_url or voice_url is present, we need to download the file from the URL
            # or use the API endpoint
            
            return {
                'id': message.id,
                'content': message.content,
                'message_type': message.message_type,
                'image_url': image_url,
                'voice_url': voice_url,
                'voice_duration': message.voice_duration,
                'created_at': message.created_at.isoformat(),
            }
        except Exception as e:
            raise e