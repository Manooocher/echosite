from django.contrib import admin
from .models import Chat, Message, ChatMember

# Register your models here.

@admin.register(Chat)
class ChatAdmin(admin.ModelAdmin):
    list_display = ('id', 'type', 'name', 'created_at', 'updated_at')
    list_filter = ('type', 'created_at')
    search_fields = ('name', 'id')
    filter_horizontal = ('members',)
    readonly_fields = ('created_at', 'updated_at')

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'chat', 'user', 'content', 'message_type', 'created_at', 'delivered', 'seen')
    list_filter = ('message_type', 'delivered', 'seen', 'created_at')
    search_fields = ('content', 'user__username', 'chat__name')
    readonly_fields = ('id', 'created_at')
    ordering = ('-created_at',)

@admin.register(ChatMember)
class ChatMemberAdmin(admin.ModelAdmin):
    list_display = ('chat', 'user', 'joined_at', 'last_seen')
    list_filter = ('joined_at',)
    search_fields = ('chat__name', 'user__username')