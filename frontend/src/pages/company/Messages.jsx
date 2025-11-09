import React, { useState, useEffect, useRef } from 'react';
import Layout from '../../components/layout/Layout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import {
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  UserCircleIcon,
  EllipsisVerticalIcon,
  PlusIcon,
  PhoneIcon,
  VideoCameraIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const CompanyMessages = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sending, setSending] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeEmail, setComposeEmail] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    const isValidObjectId = (val) => typeof val === 'string' && /^[a-fA-F0-9]{24}$/.test(val);
    if (selectedConversation && isValidObjectId(selectedConversation.id)) {
      fetchMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const mapConversation = (conv) => {
    const other = (conv.participants && conv.participants[0]) || null;
    const name = other ? `${other.firstName || ''} ${other.lastName || ''}`.trim() : 'Unknown';
    const last = conv.lastMessage || null;
    return {
      id: conv.id,
      participant: {
        name,
        role: other?.role || 'User',
        avatar: null,
        status: (other?.isOnline ? 'online' : 'offline')
      },
      lastMessage: last ? {
        content: last.content || '',
        timestamp: last.timestamp || conv.updatedAt || new Date().toISOString(),
        sender: last.senderId?.toString && user?.id && last.senderId.toString() === user.id ? 'company' : 'participant'
      } : { content: '', timestamp: conv.updatedAt || new Date().toISOString(), sender: 'participant' },
      unreadCount: conv.unreadCount || 0,
      internshipTitle: conv.metadata?.internshipTitle || null
    };
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await api.get('/messages/conversations');
      
      if (response && Array.isArray(response.conversations)) {
        const mapped = response.conversations.map(mapConversation);
        setConversations(mapped);
        if (mapped.length > 0) setSelectedConversation(mapped[0]);
      } else {
        // No data returned: show empty state
        setConversations([]);
        setSelectedConversation(null);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const mapMessage = (msg) => ({
    id: msg.id,
    content: msg.content,
    sender: msg.isOwn ? 'company' : 'participant',
    timestamp: msg.createdAt || msg.updatedAt || new Date().toISOString(),
    status: (msg.status || 'sent').toLowerCase()
  });

  const fetchMessages = async (conversationId) => {
    try {
      const response = await api.get(`/messages/conversations/${conversationId}`);
      
      if (response && Array.isArray(response.messages)) {
        setMessages(response.messages.map(mapMessage));
      } else {
        // Mock messages for demonstration
        const mockMessages = [
          {
            id: 1,
            content: 'Hello! I\'m interested in applying for the Software Development internship position.',
            sender: 'participant',
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
            status: 'read'
          },
          {
            id: 2,
            content: 'Thank you for your interest! We\'d be happy to discuss the opportunity with you. Could you tell me more about your background in software development?',
            sender: 'company',
            timestamp: new Date(Date.now() - 1000 * 60 * 90),
            status: 'read'
          },
          {
            id: 3,
            content: 'I have experience with React, Node.js, and Python. I\'ve worked on several projects during my studies and have a portfolio I can share.',
            sender: 'participant',
            timestamp: new Date(Date.now() - 1000 * 60 * 60),
            status: 'read'
          },
          {
            id: 4,
            content: 'That sounds great! Please share your portfolio link and we can schedule a brief interview to discuss further.',
            sender: 'company',
            timestamp: new Date(Date.now() - 1000 * 60 * 45),
            status: 'read'
          },
          {
            id: 5,
            content: 'Thank you for considering my application for the Software Development internship.',
            sender: 'participant',
            timestamp: new Date(Date.now() - 1000 * 60 * 30),
            status: 'delivered'
          }
        ];
        
        setMessages(mockMessages);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || sending) return;
    const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    if (!selectedConversation) {
      const email = composeEmail.trim().toLowerCase();
      if (!isValidEmail(email)) {
        toast.error('Enter a valid recipient email');
        return;
      }
    }

    try {
      setSending(true);
      const messageData = selectedConversation ? {
        conversationId: selectedConversation.id,
        content: newMessage.trim()
      } : {
        receiverEmail: composeEmail.trim().toLowerCase(),
        content: newMessage.trim()
      };

      const response = await api.post('/messages/send', messageData);
      
      const sent = response?.messageData;
      if (sent) {
        const newMsg = mapMessage(sent);
        setMessages(prev => [...prev, newMsg]);
        setNewMessage('');
        
        // If it was a new conversation by email, refresh list and select it
        if (!selectedConversation) {
          await fetchConversations();
          setComposeOpen(false);
          setComposeEmail('');
        } else {
          // Update conversation's last message
          setConversations(prev => prev.map(conv => 
            conv.id === selectedConversation.id 
              ? { ...conv, lastMessage: { content: newMsg.content, timestamp: newMsg.timestamp, sender: 'company' } }
              : conv
          ));
        }
        
        toast.success('Message sent successfully');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.participant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (conv.internshipTitle && conv.internshipTitle.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="h-[calc(100vh-4rem)] flex whatsapp-bg">
        {/* Conversations Sidebar */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-xl font-semibold text-gray-900">Messages</h1>
              <button onClick={() => { setComposeOpen(true); setSelectedConversation(null); setMessages([]); }} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <PlusIcon className="w-5 h-5" />
              </button>
            </div>
            
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <ChatBubbleLeftRightIcon className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No conversations found</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <div
                  key={conversation.id}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                    selectedConversation?.id === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="relative">
                      {conversation.participant.avatar ? (
                        <img
                          src={conversation.participant.avatar}
                          alt={conversation.participant.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <UserCircleIcon className="w-10 h-10 text-gray-400" />
                      )}
                      {conversation.participant.status === 'online' && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {conversation.participant.name}
                        </h3>
                        <span className="text-xs text-gray-500">
                          {formatTime(conversation.lastMessage.timestamp)}
                        </span>
                      </div>
                      
                      {conversation.internshipTitle && (
                        <p className="text-xs text-blue-600 mb-1">{conversation.internshipTitle}</p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600 truncate">
                          {conversation.lastMessage.content}
                        </p>
                        {conversation.unreadCount > 0 && (
                          <span className="ml-2 px-2 py-1 bg-blue-600 text-white text-xs rounded-full">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {composeOpen && !selectedConversation ? (
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">New Message</h2>
              <div className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">To (email)</label>
                  <input
                    type="email"
                    value={composeEmail}
                    onChange={(e) => setComposeEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Must be an existing account email.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={sendMessage}
                    disabled={!composeEmail.trim() || !newMessage.trim() || sending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    Send
                  </button>
                  <button
                    onClick={() => { setComposeOpen(false); setComposeEmail(''); setNewMessage(''); }}
                    className="px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 bg-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {selectedConversation.participant.avatar ? (
                      <img
                        src={selectedConversation.participant.avatar}
                        alt={selectedConversation.participant.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <UserCircleIcon className="w-10 h-10 text-gray-400" />
                    )}
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">
                        {selectedConversation.participant.name}
                      </h2>
                      <p className="text-sm text-gray-500">
                        {selectedConversation.participant.role}
                        {selectedConversation.participant.status === 'online' && (
                          <span className="ml-2 text-green-600">• Online</span>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <PhoneIcon className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <VideoCameraIcon className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <InformationCircleIcon className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                      <EllipsisVerticalIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                
                {selectedConversation.internshipTitle && (
                  <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Regarding:</strong> {selectedConversation.internshipTitle}
                    </p>
                  </div>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {messages.map((message, idx) => {
                  const previous = idx > 0 ? messages[idx - 1] : null;
                  const isFirstInGroup = !previous || previous.sender !== message.sender;
                  const isSent = message.sender === 'company';
                  const tailClass = isFirstInGroup ? (isSent ? 'sent' : 'received') : '';
                  const bubbleShape = isSent ? 'rounded-2xl rounded-br-sm' : 'rounded-2xl rounded-bl-sm';
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] px-4 py-2 chat-bubble ${bubbleShape} ${
                          isSent ? 'bg-[#330066] text-white' : 'bg-gray-100 text-gray-900'
                        } ${tailClass}`}
                      >
                        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
                        <p className={`text-[10px] mt-1 ${
                          isSent ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {formatTime(message.timestamp)}
                          {isSent && (
                            <span className="ml-1">
                              {message.status === 'sent' && '✓'}
                              {message.status === 'delivered' && '✓✓'}
                              {message.status === 'read' && '✓✓'}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200 bg-white/70">
                <div className="flex items-end space-x-2">
                  <div className="flex-1">
                    <textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      rows={1}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      style={{ minHeight: '40px', maxHeight: '120px' }}
                    />
                  </div>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <PaperAirplaneIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                <p className="text-gray-500">Choose a conversation from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CompanyMessages;

