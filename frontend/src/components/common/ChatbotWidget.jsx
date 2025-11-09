import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import chatbotService from '../../services/chatbotService';
import api from '../../services/api';

const ChatbotWidget = ({ mode = 'default' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Initialize chatbot with welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage = {
        id: Date.now(),
        type: 'bot',
        content: chatbotService.generateGreeting(user?.role),
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, user?.role]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);
    setError(null);

    try {
      // Process message with chatbot service
      const { response, needsAdmin, unresolved } = await chatbotService.processMessage(inputMessage, user?.role);

      // Simulate typing delay
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response,
        timestamp: new Date(),
        needsAdmin,
        unresolved: Boolean(unresolved)
      };

      setMessages(prev => [...prev, botMessage]);

      // If admin is needed or bot couldn't resolve, suggest admin handoff
      if (needsAdmin || botMessage.unresolved) {
        setTimeout(() => {
          const adminMessage = {
            id: Date.now() + 2,
            type: 'bot',
            content: `It looks like this might need a human. You can chat with our system admin now for faster help.`,
            timestamp: new Date(),
            showAdminHandoff: true
          };
          setMessages(prev => [...prev, adminMessage]);
        }, 1500);
      }

    } catch (error) {
      setError('Sorry, I encountered an error. Please try again.');
      console.error('Chatbot error:', error);
    } finally {
      setIsTyping(false);
    }
  };
  const handoffToAdmin = async () => {
    try {
      setIsRedirecting(true);
      if (!user) {
        navigate('/auth/login');
        return;
      }
      const res = await api.post('/messages/support/start', {});
      const conversationId = res?.conversationId;
      // Redirect to messages; newly created conversation will appear in the list
      navigate('/dashboard/messages');
    } catch (e) {
      setError(e.message || 'Failed to start support chat');
    } finally {
      setIsRedirecting(false);
    }
  };


  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };


  const handleClearChat = () => {
    setMessages([]);
    chatbotService.clearHistory();
  };

  const quickQuestions = [
    "How do I register as a student?",
    "How to find internships in Rwanda?",
    "How does AI matching work?",
    "How to post an internship as a company?",
    "What are the platform features?",
    "How to verify my school account?",
    "How to contact companies directly?",
    "What universities are supported?",
    "How to apply for internships?",
    "What is the success rate?",
    "How to get help with technical issues?",
    "What makes this platform special?"
  ];

  const isEnhanced = mode === 'enhanced';

  return (
    <>
      {/* Floating button */}
      <button
        aria-label="Open AI chatbot"
        onClick={() => setIsOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-40 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 text-white w-14 h-14 flex items-center justify-center transition-all duration-200 hover:scale-105"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4-.8L3 20l.8-4A8.94 8.94 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className={`fixed bottom-24 right-6 z-40 bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col ${isEnhanced ? 'w-[28rem] h-[34rem]' : 'w-96 h-96'}`}>
          {/* Header */}
          <div className="p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">AI Assistant</h3>
                <p className="text-xs text-blue-100">How can I help you today?</p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleClearChat}
                  className="text-blue-100 hover:text-white p-1 rounded"
                  title="Clear chat"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-blue-100 hover:text-white p-1 rounded"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            {isEnhanced && (
              <div className="mt-2 flex flex-wrap gap-2">
                <a href="/public/how-it-works" className="text-[11px] px-2 py-1 rounded bg-blue-500/30 hover:bg-blue-500/40 text-white">How it works</a>
                <a href="/auth/register" className="text-[11px] px-2 py-1 rounded bg-blue-500/30 hover:bg-blue-500/40 text-white">Create account</a>
                <a href="/public/contact" className="text-[11px] px-2 py-1 rounded bg-blue-500/30 hover:bg-blue-500/40 text-white">Contact support</a>
                <a href="mailto:admin@internshipconnect.rw" className="text-[11px] px-2 py-1 rounded bg-blue-500/30 hover:bg-blue-500/40 text-white">Email Admin</a>
                <a href="tel:+250785544391" className="text-[11px] px-2 py-1 rounded bg-blue-500/30 hover:bg-blue-500/40 text-white">Call Admin</a>
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <p>{message.content}</p>
                  {message.showAdminHandoff && (
                    <div className="mt-2 flex space-x-2">
                      <button
                        onClick={handoffToAdmin}
                        disabled={isRedirecting}
                        className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                      >
                        {isRedirecting ? 'Connecting…' : 'Chat with admin'}
                      </button>
                      {!user && (
                        <button
                          onClick={() => navigate('/auth/register')}
                          className="px-2 py-1 text-xs border border-blue-600 text-blue-600 rounded hover:bg-blue-50"
                        >
                          Create account
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            {(isEnhanced || messages.length === 1) && (
              <div className="space-y-2">
                <p className="text-xs text-gray-500">Popular help topics</p>
                <div className="grid grid-cols-2 gap-2">
                  {["How do Company/School admins register?","How to contact the System Admin?", ...quickQuestions].map((question, index) => (
                    <button
                      key={index}
                      onClick={() => setInputMessage(question)}
                      className="text-left text-[11px] text-blue-600 hover:text-blue-800 hover:bg-blue-50 p-2 rounded border border-blue-100"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t bg-gray-50 rounded-b-xl">
            {error && (
              <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded mb-2">
                {error}
              </div>
            )}
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatbotWidget;



