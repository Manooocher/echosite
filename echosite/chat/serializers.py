from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Chat, Message, ChatMember

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name']

class MessageSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    image_url = serializers.SerializerMethodField()
    voice_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'username', 'user_id', 'content', 'message_type',
            'image_url', 'voice_url', 'voice_duration',
            'created_at', 'seen', 'delivered'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_image_url(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None
    
    def get_voice_url(self, obj):
        if obj.voice:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.voice.url)
            return obj.voice.url
        return None

class ChatSerializer(serializers.ModelSerializer):
    members_count = serializers.SerializerMethodField()
    last_message = serializers.SerializerMethodField()
    last_seen = serializers.SerializerMethodField()
    
    class Meta:
        model = Chat
        fields = [
            'id', 'type', 'name', 'profile_url',
            'members_count', 'last_message', 'last_seen',
            'created_at', 'updated_at'
        ]
    
    def get_members_count(self, obj):
        return obj.members.count()
    
    def get_last_message(self, obj):
        last_msg = obj.messages.last()
        if last_msg:
            return MessageSerializer(last_msg, context=self.context).data
        return None
    
    def get_last_seen(self, obj):
        # for private chats
        if obj.type == 'private':
            request = self.context.get('request')
            if request and request.user.is_authenticated:
                # last_seen logic implementing
                return "Online"  # or use ChatMember
        return None

class ChatCreateSerializer(serializers.ModelSerializer):
    member_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Chat
        fields = ['type', 'name', 'profile_url', 'member_ids']
    
    def create(self, validated_data):
        member_ids = validated_data.pop('member_ids', [])
        request = self.context.get('request')
        
        # Generate chat ID
        if validated_data['type'] == 'private' and len(member_ids) == 1:
            # Private chat: current user + one other user
            user_ids = sorted([request.user.id, member_ids[0]])
            chat_id = f"private_{user_ids[0]}_{user_ids[1]}"
        else:
            # Group chat
            import uuid
            chat_id = f"group_{uuid.uuid4().hex[:8]}"
        
        validated_data['id'] = chat_id
        
        # Create chat
        chat = Chat.objects.create(**validated_data)
        
        # Add members
        from django.contrib.auth.models import User
        members = [request.user]  # Always include current user
        if member_ids:
            members.extend(User.objects.filter(id__in=member_ids))
        chat.members.set(members)
        
        return chat

class MessageCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['content', 'message_type', 'image', 'voice', 'voice_duration']
    
    def validate(self, data):
        message_type = data.get('message_type', 'text')
        
        if message_type == 'image' and not data.get('image'):
            raise serializers.ValidationError("Image is required for image messages")
        
        if message_type == 'voice' and not data.get('voice'):
            raise serializers.ValidationError("Voice file is required for voice messages")
        
        return data