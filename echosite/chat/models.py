from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class Chat(models.Model):
    """Chat room - can be private or group"""
    CHAT_TYPES = [
        ('private', 'Private'),
        ('group', 'Group'),
    ]
    
    id = models.CharField(max_length=100, primary_key=True)
    type = models.CharField(max_length=10, choices=CHAT_TYPES)
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # for group chats
    members = models.ManyToManyField(User, related_name='chats')
    
    # Profile picture URL (optional)
    profile_url = models.URLField(blank=True, null=True)
    
    class Meta:
        ordering = ['-updated_at']
    
    def __str__(self):
        return f"{self.type}: {self.name}"

class Message(models.Model):
    """Message model - Includes text, image, voice"""
    MESSAGE_TYPES = [
        ('text', 'Text'),
        ('image', 'Image'),
        ('voice', 'Voice'),
    ]
    
    id = models.CharField(max_length=100, primary_key=True)
    chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name='messages')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()  # for text or caption
    message_type = models.CharField(max_length=10, choices=MESSAGE_TYPES, default='text')
    
    # for image messages
    image = models.ImageField(upload_to='messages/images/', blank=True, null=True)
    
    # for voice messages
    voice = models.FileField(upload_to='messages/voices/', blank=True, null=True)
    voice_duration = models.IntegerField(default=0)  # duration per second
    
    created_at = models.DateTimeField(auto_now_add=True)
    seen = models.BooleanField(default=False)
    delivered = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['chat', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.user.username}: {self.content[:20]}"

class ChatMember(models.Model):
    """for manage members in group chats"""
    chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name='chat_members')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    joined_at = models.DateTimeField(auto_now_add=True)
    last_seen = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        unique_together = ['chat', 'user']